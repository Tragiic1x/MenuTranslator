"""A stand-in for Gemini, so tests are free, fast and predictable."""

from app.schemas import Dish, MenuTranslation

SAMPLE_MENU = MenuTranslation(
    photo_status="readable",
    dishes=[
        Dish(
            original_name="Soupe à l'oignon",
            translated_name="Onion soup",
            explanation="Slow-cooked onions in broth, usually topped with bread and melted cheese.",
            name_unclear=False,
            price_text="9,50 €",
            price_status="printed",
        ),
        Dish(
            original_name="Confit de canard",
            translated_name="Duck confit",
            explanation="Duck leg cooked slowly in its own fat until tender, then crisped.",
            name_unclear=False,
            price_text=None,
            price_status="unclear",
        ),
        Dish(
            original_name="Tarte aux…",
            translated_name=None,
            explanation=None,
            name_unclear=True,
            price_text=None,
            price_status="not_shown",
        ),
    ]
)


class FakeTranslator:
    def __init__(self, result=SAMPLE_MENU, error=None):
        self.result = result
        self.error = error
        self.calls = []

    async def translate(self, image, mime_type, language):
        self.calls.append((image, mime_type, language))
        if self.error:
            raise self.error
        return self.result
