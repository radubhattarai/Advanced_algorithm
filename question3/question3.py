from typing import Optional, List
from collections import deque


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


class Solution:
    def minServiceCenters(self, root: Optional[TreeNode]) -> int:
        """
        States: 0=not covered, 1=covered, 2=has service center
        """
        self.count = 0
        
        def dfs(node):
            if not node:
                return 1
            
            left = dfs(node.left)
            right = dfs(node.right)
            
            if left == 0 or right == 0:
                self.count += 1
                return 2
            
            if left == 2 or right == 2:
                return 1
            
            return 0
        
        if dfs(root) == 0:
            self.count += 1
        
        return self.count


def build_tree_from_array(arr: List) -> Optional[TreeNode]:
    """Build tree from level-order array"""
    if not arr or arr[0] is None:
        return None
    
    root = TreeNode(arr[0])
    queue = deque([root])
    i = 1
    
    while queue and i < len(arr):
        node = queue.popleft()
        
        if i < len(arr) and arr[i] is not None:
            node.left = TreeNode(arr[i])
            queue.append(node.left)
        i += 1
        
        if i < len(arr) and arr[i] is not None:
            node.right = TreeNode(arr[i])
            queue.append(node.right)
        i += 1
    
    return root


def print_tree(root, prefix="", is_tail=True):
    """Visual tree display"""
    if not root:
        return
    print(prefix + ("└── " if is_tail else "├── ") + str(root.val))
    children = [c for c in [root.left, root.right] if c]
    for i, child in enumerate(children):
        print_tree(child, prefix + ("    " if is_tail else "│   "), i == len(children) - 1)


def run_tests():
    print("="*70)
    print("Question 3: Minimum Service Centers in Binary Tree")
    print("="*70)
    
    test_cases = [
        {
            "name": "Assignment Example",
            "tree": [0, 0, None, 0, None, 0, None, None, 0],
            "expected": 2
        },
        {
            "name": "Single Node",
            "tree": [0],
            "expected": 1
        },
        {
            "name": "Root + 2 Children",
            "tree": [0, 0, 0],
            "expected": 1
        },
        {
            "name": "Linear Tree (4 nodes)",
            "tree": [0, 0, None, 0, None, 0],
            "expected": 2
        },
        {
            "name": "Balanced Tree (7 nodes)",
            "tree": [0, 0, 0, 0, 0, 0, 0],
            "expected": 2
        },
        {
            "name": "Two Nodes",
            "tree": [0, 0],
            "expected": 1
        },
    ]
    
    for test in test_cases:
        print(f"\n[{test['name']}]")
        print(f"Input: {test['tree']}")
        
        tree = build_tree_from_array(test['tree'])
        print("\nTree:")
        print_tree(tree)
        
        sol = Solution()
        result = sol.minServiceCenters(tree)
        
        status = "✓ PASS" if result == test['expected'] else "✗ FAIL"
        print(f"\nOutput: {result}")
        print(f"Expected: {test['expected']}")
        print(f"Status: {status}")
        print("-"*70)
    
    print("\n" + "="*70)
    print("ALL TESTS COMPLETED")
    print("="*70)


if __name__ == "__main__":
    run_tests()