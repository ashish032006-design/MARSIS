"""Module 1: Space Radiation Analysis."""

from backend.modules.base import BaseResearchModule, ModuleDefinition


RADIATION_DEF = ModuleDefinition(
    slug="radiation",
    title="Space Radiation Analysis",
    category="Space Radiation",
    purpose=(
        "Investigate Galactic Cosmic Radiation (GCR), Solar Particle Events (SPE), "
        "shielding materials, astronaut exposure limits, and deep-space habitat protection."
    ),
    why_it_matters=(
        "Outside Earth's magnetosphere, astronauts face continuous high-energy GCR heavy ions and "
        "episodic SPEs. Understanding secondary radiation cascades and shielding trade-offs is "
        "essential to protecting crew health and electronics on multi-year Mars missions."
    ),
    topics=[
        "Galactic Cosmic Radiation (GCR)",
        "Solar Particle Events (SPE)",
        "Hydrogen-Rich & Polyethylene Shielding",
        "Storm Shelter Habitat Concepts",
        "Astronaut Dose Monitoring & ALARA",
        "Radiation Effects on Spacecraft Electronics",
    ],
    suggested_questions=[
        "What are the biggest radiation threats during a human mission to Mars?",
        "Compare different radiation shielding approaches discussed in NASA reports.",
        "How do Solar Particle Events differ from Galactic Cosmic Rays in shielding requirements?",
        "What unresolved challenges remain in protecting crews from deep-space radiation?",
    ],
)


def get_module() -> BaseResearchModule:
    return BaseResearchModule(RADIATION_DEF)
