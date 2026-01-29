import math

def euclidean_distance(a, b):
    return math.sqrt((a[0] - b[0])**2 + (a[1] - b[1])**2)

def geometric_median(sensor_locations, tolerance=1e-5):
    # Initial guess: centroid
    x = sum(p[0] for p in sensor_locations) / len(sensor_locations)
    y = sum(p[1] for p in sensor_locations) / len(sensor_locations)

    while True:
        num_x = 0
        num_y = 0
        denom = 0

        for sx, sy in sensor_locations:
            dist = euclidean_distance((x, y), (sx, sy))
            if dist != 0:
                weight = 1 / dist
                num_x += sx * weight
                num_y += sy * weight
                denom += weight

        new_x = num_x / denom
        new_y = num_y / denom

        # Check convergence
        if euclidean_distance((x, y), (new_x, new_y)) < tolerance:
            break

        x, y = new_x, new_y

    # Calculate minimum total distance
    total_distance = sum(
        euclidean_distance((x, y), (sx, sy)) for sx, sy in sensor_locations
    )

    return round(total_distance, 5)

# Example Test Case
sensor_locations = [[0,1], [1,0], [1,2], [2,1],[3,1]]
print(geometric_median(sensor_locations)) 