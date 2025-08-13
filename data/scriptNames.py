#!/usr/bin/env python3
"""
Food ID Extractor Script
Extracts all food IDs from the desifoods.ts file
Place this script in the same folder as desifoods.ts
"""

import re
import os
import json

def extract_food_ids(file_path):
    """Extract all food IDs from the TypeScript file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as file:
            content = file.read()
        
        # Pattern to match id: 'some-id' or id: "some-id"
        id_pattern = r"id:"
        
        # Find all matches
        matches = re.findall(id_pattern, content)
        
        return matches
    
    except FileNotFoundError:
        print(f"❌ Error: File '{file_path}' not found!")
        print("Make sure this script is in the same folder as desifoods.ts")
        return []
    except Exception as e:
        print(f"❌ Error reading file: {e}")
        return []

def save_ids_to_files(food_ids):
    """Save the extracted IDs to different formats"""
    if not food_ids:
        print("No food IDs found!")
        return
    
    # Save as text file (one ID per line)
    with open('food_ids.txt', 'w', encoding='utf-8') as f:
        for food_id in food_ids:
            f.write(f"{food_id}\n")
    
    # Save as JSON array
    with open('food_ids.json', 'w', encoding='utf-8') as f:
        json.dump(food_ids, f, indent=2, ensure_ascii=False)
    
    # Save as CSV format
    with open('food_ids.csv', 'w', encoding='utf-8') as f:
        f.write("food_id\n")  # Header
        for food_id in food_ids:
            f.write(f"{food_id}\n")
    
    print(f"✅ Saved {len(food_ids)} food IDs to:")
    print("   📄 food_ids.txt (text format)")
    print("   📄 food_ids.json (JSON format)")
    print("   📄 food_ids.csv (CSV format)")

def main():
    print("🍽️  Food ID Extractor for Desi Meal Planner")
    print("=" * 50)
    
    # Look for desifoods.ts in current directory
    ts_file = "desifoods.ts"
    
    if not os.path.exists(ts_file):
        print(f"❌ Error: '{ts_file}' not found in current directory!")
        print("Make sure you run this script from the data/ folder")
        return
    
    print(f"📂 Reading file: {ts_file}")
    
    # Extract food IDs
    food_ids = extract_food_ids(ts_file)
    
    if food_ids:
        print(f"✅ Found {len(food_ids)} food items")
        print("\n🆔 Food IDs:")
        print("-" * 30)
        
        # Display first 10 IDs as preview
        for i, food_id in enumerate(food_ids[:10], 1):
            print(f"{i:2d}. {food_id}")
        
        if len(food_ids) > 10:
            print(f"    ... and {len(food_ids) - 10} more")
        
        print(f"\n📊 Total food items: {len(food_ids)}")
        
        # Ask user if they want to save to files
        save_choice = input("\n💾 Save IDs to files? (y/n): ").lower().strip()
        
        if save_choice in ['y', 'yes']:
            save_ids_to_files(food_ids)
        else:
            print("IDs not saved to files.")
    
    else:
        print("❌ No food IDs found! Check if the file format is correct.")

if __name__ == "__main__":
    main()