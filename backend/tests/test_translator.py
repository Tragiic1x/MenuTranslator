"""Tests our Gemini code with a fake client. Nothing goes over the network."""

import asyncio
from types import SimpleNamespace

import pytest
from google.genai import errors

from app import translator as translator_module
from app.schemas import Dish, MenuTranslation
from app.translator import (
    GeminiTranslator,
    QuotaReached,
    ServiceBusy,
    SetupProblem,
    TookTooLong,
    TranslationError,
)
from tests.fakes import SAMPLE_MENU


GOOD_REPLY = SAMPLE_MENU.model_dump_json()


@pytest.fixture(autouse=True)
def no_waiting(monkeypatch):
    monkeypatch.setattr(translator_module, "RETRY_WAITS", (0, 0))


def translator_replying(*replies):
    """Give one reply per call, in order. An exception is raised, text is returned."""
    translator = GeminiTranslator(api_key="fake-key", model="fake-model")
    remaining = list(replies)
    calls = []

    async def generate_content(**kwargs):
        calls.append(kwargs)
        reply = remaining.pop(0)
        if isinstance(reply, Exception):
            raise reply
        return SimpleNamespace(text=reply)

    models = SimpleNamespace(generate_content=generate_content)
    translator._client = SimpleNamespace(aio=SimpleNamespace(models=models))
    return translator, calls


def google_error(code, message="details"):
    return errors.APIError(code, {"error": {"message": message, "status": "STATUS"}})


def run(translator):
    return asyncio.run(translator.translate(b"photo", "image/jpeg", "French"))


def test_reply_becomes_a_menu():
    translator, calls = translator_replying(GOOD_REPLY)
    assert run(translator) == SAMPLE_MENU
    assert calls[0]["model"] == "fake-model"
    assert calls[0]["contents"][1].inline_data.data == b"photo"
    assert calls[0]["config"].response_schema is MenuTranslation
    assert "into French" in calls[0]["config"].system_instruction


@pytest.mark.parametrize("text", [None, "", "not json", '{"wrong": 1}'])
def test_unusable_reply_is_an_error(text):
    translator, _ = translator_replying(text)
    with pytest.raises(TranslationError):
        run(translator)


def test_network_failure_is_an_error():
    translator, _ = translator_replying(ConnectionError())
    with pytest.raises(TranslationError):
        run(translator)


def test_busy_service_is_retried_until_it_works():
    translator, calls = translator_replying(google_error(503), google_error(500), GOOD_REPLY)
    assert run(translator) == SAMPLE_MENU
    assert len(calls) == 3


def test_gives_up_after_three_busy_replies():
    translator, calls = translator_replying(*[google_error(503)] * 3)
    with pytest.raises(ServiceBusy):
        run(translator)
    assert len(calls) == 3


@pytest.mark.parametrize(
    "error, expected",
    [
        (google_error(429), QuotaReached),
        (google_error(504), TookTooLong),
        (google_error(400, "API key not valid. Please pass a valid API key."), SetupProblem),
        (google_error(403), SetupProblem),
        (google_error(404), SetupProblem),
        (google_error(400), TranslationError),
    ],
)
def test_other_errors_are_named_and_not_retried(error, expected):
    translator, calls = translator_replying(error)
    with pytest.raises(TranslationError) as caught:
        run(translator)
    assert type(caught.value) is expected
    assert len(calls) == 1


def test_slow_reply_is_stopped(monkeypatch):
    monkeypatch.setattr(translator_module, "TOTAL_SECONDS", 0.01)
    translator, _ = translator_replying(GOOD_REPLY)

    async def never_answers(*args):
        await asyncio.sleep(10)

    translator._ask_gemini = never_answers
    with pytest.raises(TookTooLong):
        run(translator)


@pytest.mark.parametrize("photo_status", ["unreadable", "not_a_menu"])
def test_dishes_from_a_bad_photo_are_dropped(photo_status):
    menu = MenuTranslation(photo_status=photo_status, dishes=SAMPLE_MENU.dishes)
    assert menu.dishes == []


def test_partly_readable_with_no_dishes_is_unreadable():
    menu = MenuTranslation(photo_status="partly_readable", dishes=[])
    assert menu.photo_status == "unreadable"


@pytest.mark.parametrize(
    "price_text, status, expected",
    [("€12?", "unclear", (None, "unclear")), (None, "printed", (None, "unclear"))],
)
def test_contradictory_price_is_never_shown(price_text, status, expected):
    dish = Dish(
        original_name="Pizza",
        translated_name="Pizza",
        explanation="Flatbread with toppings.",
        name_unclear=False,
        price_text=price_text,
        price_status=status,
    )
    assert (dish.price_text, dish.price_status) == expected
