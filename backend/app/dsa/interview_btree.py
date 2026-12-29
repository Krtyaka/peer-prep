"""B-Tree index for interview IDs (application-level index, not a DB index)."""

class _Node:
    def __init__(self, leaf=True):
        self.leaf = leaf
        self.keys = []
        self.children = []


class InterviewBTree:
    def __init__(self, minimum_degree=3):
        if minimum_degree < 2:
            raise ValueError("minimum_degree must be at least 2")
        self.t = minimum_degree
        self.root = _Node()

    def search(self, key):
        node = self.root
        while node:
            i = 0
            while i < len(node.keys) and key > node.keys[i]:
                i += 1
            if i < len(node.keys) and node.keys[i] == key:
                return key
            if node.leaf:
                return None
            node = node.children[i]
        return None

    def insert(self, key):
        if self.search(key) is not None:
            return False
        root = self.root
        if len(root.keys) == 2 * self.t - 1:
            new_root = _Node(leaf=False)
            new_root.children.append(root)
            self.root = new_root
            self._split_child(new_root, 0)
            self._insert_non_full(new_root, key)
        else:
            self._insert_non_full(root, key)
        return True

    def _split_child(self, parent, index):
        degree = self.t
        full = parent.children[index]
        right = _Node(leaf=full.leaf)
        median = full.keys[degree - 1]
        right.keys = full.keys[degree:]
        full.keys = full.keys[:degree - 1]
        if not full.leaf:
            right.children = full.children[degree:]
            full.children = full.children[:degree]
        parent.children.insert(index + 1, right)
        parent.keys.insert(index, median)

    def _insert_non_full(self, node, key):
        i = len(node.keys) - 1
        if node.leaf:
            node.keys.append(None)
            while i >= 0 and key < node.keys[i]:
                node.keys[i + 1] = node.keys[i]
                i -= 1
            node.keys[i + 1] = key
            return
        while i >= 0 and key < node.keys[i]:
            i -= 1
        i += 1
        if len(node.children[i].keys) == 2 * self.t - 1:
            self._split_child(node, i)
            if key > node.keys[i]:
                i += 1
        self._insert_non_full(node.children[i], key)

    def traverse(self):
        result = []
        def walk(node):
            for i, key in enumerate(node.keys):
                if not node.leaf:
                    walk(node.children[i])
                result.append(key)
            if not node.leaf:
                walk(node.children[-1])
        walk(self.root)
        return result
