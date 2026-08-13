# SECOND-BRAIN-KNOWLEDGE-PAPER.md — Loop Engineering (cobusgreyling/loop-engineering) Optimizer

A curated knowledge base of research papers, books, and authoritative sources underpinning this skill's methodology. These should be consulted (and their principles extracted into skill reference files) when building the actual skill.

> **Note on sourcing:** This list was compiled from general subject-matter knowledge to give the skill a strong research foundation to build from. Before relying on any specific citation (e.g., in an academic, legal, or professional deliverable), verify the exact title, year, and venue independently, as this list has not been individually re-verified against live databases at compilation time.

## Research Papers & Sources (20)

1. C. Greyling (2026). loop-engineering: Practical patterns, starters & CLI tools for loop engineering with AI coding agents. GitHub — Primary source: repository README, LOOP.md, and docs/ that this optimization skill directly builds on.
2. C. Greyling (2026). loop-engineering/docs/primitives-matrix.md and docs/cli-front-door.md. GitHub — Primary source for the CLI surface (loop init/doctor/audit/sync/cost/worktree) being optimized.
3. C. Greyling (2026). Loop Engineering (essay). cobusgreyling.substack.com — Primary conceptual source explaining the shift from manual prompting to designed agent loops, referenced throughout the skill's framing.
4. A. Osmani (2025). Beyond Vibe Coding: Agent Harness Engineering. Public talks and posts (widely cited in the AI-agent-tooling community) — Foundational framing for 'harness engineering' that loop-engineering explicitly builds on.
5. Anthropic (2025). Effective Harnesses for Long-Running Agents. Anthropic Engineering Blog — Foundational research on designing control systems (harnesses) around long-running coding agents, directly relevant to loop design.
6. K. Beck (2002). Test-Driven Development: By Example. Addison-Wesley — Foundational verifier-first development discipline underlying the 'verifier required, no auto-merge by default' pattern.
7. M. Fowler (2006). Continuous Integration. martinfowler.com — Foundational CI discipline relevant to designing report-only vs. auto-fix loop staging.
8. G. Kim, J. Humble, P. Debois, J. Willis (2016). The DevOps Handbook. IT Revolution Press — Foundational automation-staging and feedback-loop discipline applicable to agent-loop rollout planning.
9. J. Humble, D. Farley (2010). Continuous Delivery: Reliable Software Releases through Build, Test, and Deployment Automation. Addison-Wesley — Foundational staged-automation and deployment-pipeline discipline relevant to L1→L2 rollout.
10. R. Kohavi, R. Longbotham (2017). Online Controlled Experiments and A/B Testing. In Encyclopedia of Machine Learning and Data Mining — Methodological reference for staged, measurable rollout of automated changes, applicable to loop-readiness scoring philosophy.
11. E. Brynjolfsson, T. Mitchell (2017). What Can Machine Learning Do? Workforce Implications. Science — Task-suitability framework relevant to deciding what work is appropriate to delegate to an autonomous loop vs. a human.
12. D. Parnas (1972). On the Criteria to Be Used in Decomposing Systems into Modules. Communications of the ACM — Foundational modularity principle relevant to designing isolated, composable loop patterns.
13. L. Lamport (1978). Time, Clocks, and the Ordering of Events in a Distributed System. Communications of the ACM — Foundational distributed-systems consistency theory relevant to STATE.md/LOOP.md drift-detection design.
14. E. Brewer (2000). Towards Robust Distributed Systems (CAP Theorem talk). PODC — Foundational consistency/availability trade-off theory relevant to multi-loop/fleet state coordination.
15. GitHub Actions Documentation (2021). Scheduled Workflows and repository_dispatch Events. GitHub — Primary technical reference for the cron/webhook triggering patterns loop-engineering integrates with.
16. Model Context Protocol Specification (2024). Anthropic — Primary technical reference underlying loop-engineering's optional MCP runtime lookup server.
17. B. Cherny (2025). Public talks and interviews on agent-loop design practice. (Widely cited in the AI-coding-agent community and referenced directly by loop-engineering's README) — Primary conceptual source for the 'I don't prompt Claude anymore, I have loops running' framing.
18. N. Forsgren, J. Humble, G. Kim (2018). Accelerate: The Science of Lean Software and DevOps. IT Revolution Press — Empirical research on software-delivery performance metrics applicable to measuring loop effectiveness over time.
19. D. Sculley et al. (2015). Hidden Technical Debt in Machine Learning Systems. NeurIPS — Foundational research on the maintenance burden of automated/ML-driven systems, relevant to why loop-engineering emphasizes STATE.md discipline and human handoff points.
20. S. Brand (1994). How Buildings Learn: What Happens After They're Built. Viking — Cited conceptually (via 'pace layering' thinking) as a framework for reasoning about which parts of a system (fast-changing loops vs. slow-changing harness) should evolve at different speeds.

## How to Use This Knowledge Base

1. When building the skill's `SKILL.md`, distill the operational principle from each source into a concrete instruction or checklist item — don't just cite the paper, apply its finding.
2. Group sources by the methodology they support (see `PROJECT-detail.md` §3.2) and place detailed extracts in `references/` files so the main `SKILL.md` stays under the recommended length.
3. Keep this file updated as new relevant research is found during skill iteration.
