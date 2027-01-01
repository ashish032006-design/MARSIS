"""Module 3: Spacecraft Design and Engineering."""

from backend.modules.base import BaseResearchModule, ModuleDefinition


SPACECRAFT_DEF = ModuleDefinition(
    slug="spacecraft",
    title="Spacecraft Design and Engineering",
    category="Spacecraft Design",
    purpose=(
        "Examine engineering requirements for Mars transit habitats, surface habitats, "
        "propulsion, power, thermal control, structural reliability, and Entry, Descent, and Landing (EDL)."
    ),
    why_it_matters=(
        "Spacecraft structural integrity, propulsion efficiency, power generation, and high-mass EDL "
        "directly govern crew safety, payload delivery to Mars, and mission success over multi-year timelines."
    ),
    topics=[
        "Mars Transit & Deep Space Habitats",
        "Entry, Descent, and Landing (EDL) for Heavy Payloads",
        "Space Propulsion (Chemical, SEP, NTP)",
        "Power Systems (Solar Arrays & Fission Surface Power)",
        "Thermal Control & Micrometeoroid Protection",
        "Mars Surface Habitats & Dust Mitigation",
    ],
    suggested_questions=[
        "What are the major engineering challenges of designing a Mars transit habitat?",
        "What are the major challenges associated with Mars entry, descent, and landing?",
        "Compare spacecraft propulsion and power options discussed in NASA Mars studies.",
        "How do NASA reports address thermal control and structural reliability for deep space?",
    ],
)


def get_module() -> BaseResearchModule:
    return BaseResearchModule(SPACECRAFT_DEF)
