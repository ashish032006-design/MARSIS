"""Module 5: Central Human Mission to Mars Research Assistant."""

from backend.modules.base import BaseResearchModule, ModuleDefinition


RESEARCH_ASSISTANT_DEF = ModuleDefinition(
    slug="research-assistant",
    title="Human Mission to Mars Research Assistant",
    category="Human Mission to Mars",
    purpose=(
        "Cross-disciplinary AI research assistant searching all five NASA Mars research domains "
        "to synthesize findings, compare reports, and identify research gaps."
    ),
    why_it_matters=(
        "Human Mars exploration spans interdependent radiation, life support, spacecraft, and "
        "trajectory challenges. Central cross-domain synthesis connects findings across hundreds of pages."
    ),
    topics=[
        "Cross-Domain Mars Architecture Trade-offs",
        "Crew Survival & Radiation-Life Support Coupling",
        "Technology Readiness & Research Gaps",
        "Multi-Document Evidence Synthesis",
    ],
    suggested_questions=[
        "What are the major research gaps in long-duration human space exploration?",
        "How do radiation shielding requirements impact Mars transit habitat mass and propulsion?",
        "What technologies are needed for a self-sustaining Mars transit and surface habitat?",
        "Summarize NASA Design Reference Architecture considerations for a human Mars mission.",
    ],
)


def get_module() -> BaseResearchModule:
    return BaseResearchModule(RESEARCH_ASSISTANT_DEF)
