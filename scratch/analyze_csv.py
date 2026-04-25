import csv
import os

csv_path = "Resume.csv"
categories = set()
count = 0

with open(csv_path, 'r', encoding='utf-8') as f:
    reader = csv.DictReader(f)
    for row in reader:
        categories.add(row['Category'])
        count += 1

print(f"Total rows: {count}")
print(f"Unique categories ({len(categories)}):")
for c in sorted(categories):
    print(f" - {c}")
