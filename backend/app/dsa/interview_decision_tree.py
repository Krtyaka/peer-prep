"""Binary decision tree for a guided DSA interview-readiness pathway."""

from __future__ import annotations
from dataclasses import dataclass


@dataclass(frozen=True)
class DecisionNode:
    node_id: str
    prompt: str | None = None
    yes: "DecisionNode | None" = None
    no: "DecisionNode | None" = None
    recommendation: str | None = None
    explanation: str | None = None

    @property
    def is_leaf(self) -> bool:
        return self.recommendation is not None


class InterviewReadinessTree:
    """A real yes/no binary tree, traversed one answer at a time."""

    def __init__(self) -> None:
        self.root = DecisionNode(
            node_id="fundamentals",
            prompt="Can you solve basic array and string problems without looking at a solution?",
            yes=DecisionNode(
                node_id="complexity",
                prompt="Can you explain the time and space complexity of your solution?",
                yes=DecisionNode(
                    node_id="medium_problems",
                    prompt="Can you solve medium-level problems using common data structures?",
                    yes=DecisionNode(
                        node_id="advanced_path", recommendation="Advanced DSA practice",
                        explanation="Move towards trees, graphs, dynamic programming and timed interview sets.",
                    ),
                    no=DecisionNode(
                        node_id="medium_path", recommendation="Intermediate problem-solving",
                        explanation="Practise hash maps, stacks, queues, linked lists and two-pointer patterns.",
                    ),
                ),
                no=DecisionNode(
                    node_id="complexity_path", recommendation="Complexity analysis practice",
                    explanation="Work on Big-O time and space analysis before increasing problem difficulty.",
                ),
            ),
            no=DecisionNode(
                node_id="fundamentals_path", recommendation="DSA fundamentals",
                explanation="Start with arrays, strings, loops, searching and basic problem-solving patterns.",
            ),
        )
        self._nodes: dict[str, DecisionNode] = {}
        self._index(self.root)

    def _index(self, node: DecisionNode | None) -> None:
        if node is None:
            return
        self._nodes[node.node_id] = node
        self._index(node.yes)
        self._index(node.no)

    def start(self) -> dict:
        return self._serialize(self.root)

    def answer(self, node_id: str, answer: bool) -> dict:
        node = self._nodes.get(node_id)
        if node is None or node.is_leaf:
            raise ValueError("This decision step is not available.")
        next_node = node.yes if answer else node.no
        if next_node is None:
            raise ValueError("The selected branch is not available.")
        return self._serialize(next_node)

    def _serialize(self, node: DecisionNode) -> dict:
        if node.is_leaf:
            return {
                "node_id": node.node_id,
                "is_complete": True,
                "recommendation": node.recommendation,
                "explanation": node.explanation,
            }
        return {
            "node_id": node.node_id,
            "is_complete": False,
            "question": node.prompt,
            "available_answers": ["yes", "no"],
        }
