"""Doubly linked list used to build and traverse a student's activity timeline."""
class _Node:
    __slots__ = ("value", "previous", "next")
    def __init__(self, value):
        self.value = value
        self.previous = None
        self.next = None

class DoublyLinkedActivityList:
    def __init__(self):
        self.head = self.tail = None
        self.size = 0

    def append(self, value):
        node = _Node(value)
        if self.tail is None:
            self.head = self.tail = node
        else:
            node.previous = self.tail
            self.tail.next = node
            self.tail = node
        self.size += 1

    def forward(self):
        values, node = [], self.head
        while node is not None:
            values.append(node.value)
            node = node.next
        return values

    def backward(self):
        values, node = [], self.tail
        while node is not None:
            values.append(node.value)
            node = node.previous
        return values
