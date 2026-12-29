from collections import deque


class PeerGraph:
    """Undirected graph of accepted peer connections.

    Connection requests are intentionally not represented as edges. The graph is
    rebuilt from accepted database records so SQLite remains the source of truth.
    """

    def __init__(self):
        self._adjacency: dict[int, set[int]] = {}

    def add_vertex(self, student_id: int) -> None:
        self._adjacency.setdefault(student_id, set())

    def add_edge(self, first_id: int, second_id: int) -> None:
        if first_id == second_id:
            return
        self.add_vertex(first_id)
        self.add_vertex(second_id)
        self._adjacency[first_id].add(second_id)
        self._adjacency[second_id].add(first_id)

    def neighbors(self, student_id: int) -> list[int]:
        return sorted(self._adjacency.get(student_id, set()))

    def bfs(self, start_id: int) -> list[int]:
        if start_id not in self._adjacency:
            return []
        visited = {start_id}
        order = []
        queue = deque([start_id])
        while queue:
            current = queue.popleft()
            order.append(current)
            for neighbor in self.neighbors(current):
                if neighbor not in visited:
                    visited.add(neighbor)
                    queue.append(neighbor)
        return order

    def dfs(self, start_id: int) -> list[int]:
        if start_id not in self._adjacency:
            return []
        visited = set()
        order = []
        stack = [start_id]
        while stack:
            current = stack.pop()
            if current in visited:
                continue
            visited.add(current)
            order.append(current)
            # Reverse push order so traversal remains ascending and deterministic.
            for neighbor in reversed(self.neighbors(current)):
                if neighbor not in visited:
                    stack.append(neighbor)
        return order

    def degree(self, student_id: int) -> int:
        return len(self._adjacency.get(student_id, set()))
