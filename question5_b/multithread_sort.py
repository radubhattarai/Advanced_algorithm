import threading

arr = [7, 12, 19, 3, 18, 4, 2, 6, 15, 8]
mid = len(arr) // 2
temp = [0] * len(arr)
lock = threading.Lock()

def sort_part(s, e):
    global arr
    with lock:
        arr[s:e] = sorted(arr[s:e])
    print(f"After sort: {arr}")

def merge():
    global arr, temp
    i = j = k = 0
    j = mid
    
    with lock:
        while i < mid and j < len(arr):
            if arr[i] <= arr[j]:
                temp[k] = arr[i]
                i += 1
            else:
                temp[k] = arr[j]
                j += 1
            k += 1
        temp[k:] = arr[i:mid] + arr[j:]
    
    print(f"After merge: {temp}")

print("Input:", arr)
print()

t1 = threading.Thread(target=sort_part, args=(0, mid))
t2 = threading.Thread(target=sort_part, args=(mid, len(arr)))

t1.start()
t2.start()
t1.join()
t2.join()

t3 = threading.Thread(target=merge)
t3.start()
t3.join()

print("\nFinal Output:", temp)