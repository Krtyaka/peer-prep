"""Binary Search Tree used as an in-memory index for student records.

SQLite remains the persistent source of truth. The tree is rebuilt from the
active student rows when a directory request is made.
"""

from __future__ import annotations
from dataclasses import dataclass
from typing import Any, Iterable


@dataclass
class _Node:
    key: int
    value: Any
    left: "_Node | None" = None
    right: "_Node | None" = None


class StudentBST:
    """BST keyed by each student's unique database ID."""

    def __init__(self) -> None:
        self.root: _Node | None = None
        self.size = 0

    def insert(self, key: int, value: Any) -> None:
        if self.root is None:
            self.root = _Node(key, value)
            self.size = 1
            return
        node = self.root
        while True:
            if key == node.key:
                node.value = value
                return
            if key < node.key:
                if node.left is None:
                    node.left = _Node(key, value)
                    self.size += 1
                    return
                node = node.left
            else:
                if node.right is None:
                    node.right = _Node(key, value)
                    self.size += 1
                    return
                node = node.right

    def search(self, key: int) -> Any | None:
        node = self.root
        while node is not None:
            if key == node.key:
                return node.value
            node = node.left if key < node.key else node.right
        return None

    def _minimum(self, node: _Node) -> _Node:
        while node.left is not None:
            node = node.left
        return node

    def delete(self, key: int) -> bool:
        removed = False

        def remove(node: _Node | None) -> _Node | None:
            nonlocal removed
            if node is None:
                return None
            if key < node.key:
                node.left = remove(node.left)
            elif key > node.key:
                node.right = remove(node.right)
            else:
                removed = True
                if node.left is None:
                    return node.right
                if node.right is None:
                    return node.left
                successor = self._minimum(node.right)
                node.key, node.value = successor.key, successor.value
                successor_key = successor.key
                def remove_successor(current: _Node | None) -> _Node | None:
                    if current is None:
                        return None
                    if successor_key < current.key:
                        current.left = remove_successor(current.left)
                    elif successor_key > current.key:
                        current.right = remove_successor(current.right)
                    else:
                        return current.right if current.left is None else current.left
                    return current
                node.right = remove_successor(node.right)
            return node

        self.root = remove(self.root)
        if removed:
            self.size -= 1
        return removed

    def inorder(self) -> list[Any]:
        result: list[Any] = []
        stack: list[_Node] = []
        node = self.root
        while stack or node is not None:
            while node is not None:
                stack.append(node)
                node = node.left
            node = stack.pop()
            result.append(node.value)
            node = node.right
        return result

    @classmethod
    def from_records(cls, records: Iterable[Any]) -> "StudentBST":
        tree = cls()
        for record in records:
            tree.insert(record.id, record)
        return tree
