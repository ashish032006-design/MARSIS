"""Module 2: Life Support System Analysis."""

from backend.modules.base import BaseResearchModule, ModuleDefinition


LIFE_SUPPORT_DEF = ModuleDefinition(
    slug="life-support",
    title="Life Support System Analysis",
    category="Life Support Systems",
    purpose=(
        "Analyze closed-loop Environmental Control and Life Support Systems (ECLSS), "
        "oxygen generation, water recovery, CO2 removal, and reliability without Earth resupply."
    ),
    why_it_matters=(
        "A Mars mission lasts ~900–1,000 days without rapid cargo resupply. High-closure, "
        "fault-tolerant air and water regeneration is critical for keeping crew mass budgets "
        "feasible and ensuring survival in transit and on the Martian surface."
    ),
    topics=[
        "Oxygen Generation & Sabatier CO2 Reduction",
        "Water Recovery & Urine Processing",
        "Carbon Dioxide & Trace Contaminant Removal",
        "Cabin Atmosphere Pressure & O2/N2 Control",
        "Thermal & Humidity Control",
        "ECLSS Reliability & Spare Parts Logistics",
    ],
    suggested_questions=[
        "How do closed-loop life support systems work for Mars missions?",
        "What technologies are used to recycle water in spacecraft?",
        "How can oxygen be generated and maintained during a Mars mission?",
        "What reliability challenges affect long-duration ECLSS architectures?",
    ],
)


def get_module() -> BaseResearchModule:
    return BaseResearchModule(LIFE_SUPPORT_DEF)
