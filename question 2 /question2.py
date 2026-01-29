

from typing import List


class Solution:
    def maxPoints(self, tile_multipliers: List[int]) -> int:
        """
        Optimal solution using Interval DP
        Time: O(n³), Space: O(n²)
        """
        n = len(tile_multipliers)
        nums = [1] + tile_multipliers + [1]
        dp = [[0 for _ in range(n + 2)] for _ in range(n + 2)]
        
        # length is the number of tiles in the interval
        for length in range(1, n + 1):
            for l in range(n - length + 1):
                r = l + length - 1
                # Try each tile k as the LAST one to shatter
                for k in range(l, r + 1):
                    dp[l][r] = max(dp[l][r], 
                                   dp[l][k-1] + dp[k+1][r] + nums[k] * nums[l-1] * nums[r+1])
        
        return dp[0][n-1]



class SolutionCompact:
    def maxPoints(self, nums: List[int]) -> int:
        n = len(nums)
        nums = [1] + nums + [1]
        dp = [[0] * (n + 2) for _ in range(n + 2)]
        
        for length in range(1, n + 1):
            for l in range(n - length + 1):
                r = l + length - 1
                for k in range(l, r + 1):
                    dp[l][r] = max(dp[l][r], dp[l][k-1] + dp[k+1][r] + nums[k] * nums[l-1] * nums[r+1])
        
        return dp[0][n-1]



class SolutionReferenceStyle:
    def maxPoints(self, nums: List[int]) -> int:
        n = len(nums)
        nums = [1] + nums + [1]  # Add boundaries
        dp = [[0 for _ in range(n + 2)] for _ in range(n + 2)]
        
        # i represents the gap/length between l and r
        for i in range(1, n + 1):
            for l in range(n):
                if i + l > n:  # Out of bounds check
                    break
                r = i + l - 1
                for k in range(l, r + 1):
                    dp[l][r] = max(dp[l][r], 
                                   dp[l][k-1] + dp[k+1][r] + 
                                   nums[k] * nums[l-1] * nums[r + 1])
        
        return dp[0][n-1]




def test():
    sol = Solution()
    
    # Example 1
    result1 = sol.maxPoints([3, 1, 5, 8])
    print(f"Example 1: [3, 1, 5, 8] -> {result1} (Expected: 167)")
    assert result1 == 167
    
    # Example 2
    result2 = sol.maxPoints([1, 5])
    print(f"Example 2: [1, 5] -> {result2} (Expected: 10)")
    assert result2 == 10
    
    # Additional tests
    print(f"\nAdditional: [3, 1, 5] -> {sol.maxPoints([3, 1, 5])}")
    print(f"Additional: [1] -> {sol.maxPoints([1])}")
    
    print("\n All tests passed!")


if __name__ == "__main__":
    test()

