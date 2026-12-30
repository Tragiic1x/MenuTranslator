"""The shape of the data. Gemini must fill it in, and our API returns it."""

from typing import Literal

from pydantic import BaseModel, Field, model_validator


class Dish(BaseModel):
    original_name: str = Field(
        description="Dish name exactly as printed. If partly unreadable, only the readable part."
    )
    english_name: str | None = Field(
        description="English translation, or null if the name is too unclear to translate."
    )
    explanation: str | None = Field(
        description="One or two plain sentences on what the dish is, or null if unclear."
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
    dishes: list[Dish]
