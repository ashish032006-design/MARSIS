"""Module 4: Mars Mission Planning."""

from backend.modules.base import BaseResearchModule, ModuleDefinition


MISSION_PLANNING_DEF = ModuleDefinition(
    slug="mission-planning",
    title="Mars Mission Planning",
    category="Mission Planning",
    purpose=(
        "Support preliminary exploration of Mars mission architectures, interplanetary trajectories, "
        "launch windows, surface operations, logistics, return planning, and abort strategies."
    ),
    why_it_matters=(
        "Mission planning coordinates orbital mechanics, crew timelines, logistics mass, "
        "communication delays, and abort contingencies across Earth-Mars synodic cycles."
    ),
    topics=[
        "Design Reference Architectures (DRA)",
        "Conjunction vs. Opposition Trajectories",
        "Mars Launch Windows & Transit Duration",
        "Surface Operations & ISRU Logistics",
        "Earth Return & Ascent Planning",
        "In-Space Abort & Contingency Strategies",
    ],
    suggested_questions=[
        "What are the important considerations when planning a human mission to Mars?",
        "Compare conjunction-class and opposition-class Mars mission trajectories.",
        "What in-space abort strategies are analyzed in NASA Mars mission studies?",
        "How do launch windows and logistics affect Mars surface mission planning?",
    ],
    disclaimer=(
        "PRELIMINARY RESEARCH ONLY: Conceptual outputs summarize NASA studies and must NOT be "
        "treated as validated flight plans, operational trajectories, or certified engineering calculations."
    ),
)


def get_module() -> BaseResearchModule:
    return BaseResearchModule(MISSION_PLANNING_DEF)
