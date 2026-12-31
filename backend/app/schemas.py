"""The shape of the data. Gemini must fill it in, and our API returns it."""

from typing import Literal

from pydantic import BaseModel, Field, model_validator


# The only languages we accept, so nobody can slip other text into the AI prompt.
# Keep in step with frontend/src/languages.js.
Language = Literal[
    "Arabic",
    "Bengali",
    "Chinese (Simplified)",
    "Chinese (Traditional)",
    "Dutch",
    "English",
    "Filipino",
    "French",
    "German",
    "Greek",
    "Gujarati",
    "Hebrew",
    "Hindi",
    "Indonesian",
    "Italian",
    "Japanese",
    "Korean",
    "Malay",
    "Persian",
    "Polish",
    "Portuguese",
    "Punjabi",
    "Romanian",
    "Russian",
    "Spanish",
    "Swahili",
    "Swedish",
    "Tamil",
    "Thai",
    "Turkish",
    "Ukrainian",
    "Urdu",
    "Vietnamese",
]


class Dish(BaseModel):
    original_name: str = Field(
        description="Dish name exactly as printed. If partly unreadable, only the readable part."
    )
    translated_name: str | None = Field(
        description="Name in the requested language, or null if too unclear to translate."
    )
    explanation: str | None = Field(
        description="One or two plain sentences, in the requested language, on what the dish is. Null if unclear."
    )
    name_unclear: bool = Field(
        description="True if any part of the name is hard to read or the dish is not recognised."
    )
    price_text: str | None = Field(
        description="Price exactly as printed, including any currency symbol. Null if none or unclear."
    )
    price_status: Literal["printed", "not_shown", "unclear"] = Field(
        description="printed: clearly readable. not_shown: no price on the menu. unclear: hard to read."
    )

    @model_validator(mode="after")
    def never_show_a_guessed_price(self):
        # The AI could contradict itself, so the rule is enforced here too.
        if self.price_status == "printed" and not self.price_text:
            self.price_status = "unclear"
        if self.price_status != "printed":
            self.price_text = None
        return self


class MenuTranslation(BaseModel):
    # First on purpose: the AI judges the photo before it lists any dishes.
    photo_status: Literal["readable", "partly_readable", "unreadable", "not_a_menu"] = Field(
        description=(
            "readable: a menu whose dishes can be read, even if a few details are unclear. "
            "partly_readable: a menu where some dishes are too blurry, dark or cut off to list. "
            "unreadable: probably a menu, but no dish can be read. "
            "not_a_menu: the photo does not show a list of food or drinks for sale."
        )
    )
    dishes: list[Dish] = Field(description="Empty if the photo is unreadable or not_a_menu.")

    @model_validator(mode="after")
    def never_list_dishes_from_a_bad_photo(self):
        if self.photo_status in ("unreadable", "not_a_menu"):
            self.dishes = []
        elif self.photo_status == "partly_readable" and not self.dishes:
            self.photo_status = "unreadable"
        return self
