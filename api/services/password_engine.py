import math
import string
from typing import Dict, List, Any

# Top 100 common passwords (simplified for demo)
COMMON_PASSWORDS = {
    "123456", "password", "12345678", "qwerty", "123456789", "12345", "1234",
    "111111", "1234567", "dragon", "123123", "baseball", "password123",
    "monkey", "letmein", "admin", "admin123", "welcome", "iloveyou"
}

def _get_char_classes(password: str) -> List[str]:
    classes = []
    if any(c.islower() for c in password): classes.append("lowercase")
    if any(c.isupper() for c in password): classes.append("uppercase")
    if any(c.isdigit() for c in password): classes.append("digits")
    if any(c in string.punctuation for c in password): classes.append("special")
    return classes

def _get_charset_size(classes: List[str]) -> int:
    size = 0
    if "lowercase" in classes: size += 26
    if "uppercase" in classes: size += 26
    if "digits" in classes: size += 10
    if "special" in classes: size += 32
    return size if size > 0 else 1

def calculate_entropy(password: str) -> Dict[str, Any]:
    if not password:
        return {"shannon_entropy": 0, "charset_entropy": 0, "charset_size": 0, "length": 0, "char_classes": []}
        
    classes = _get_char_classes(password)
    charset_size = _get_charset_size(classes)
    length = len(password)
    
    # Charset entropy (bits) = log2(charset_size^length) = length * log2(charset_size)
    charset_entropy = length * math.log2(charset_size)
    
    # Shannon entropy
    from collections import Counter
    freqs = Counter(password)
    probs = [count / length for count in freqs.values()]
    shannon_entropy = -sum(p * math.log2(p) for p in probs)
    
    return {
        "shannon_entropy": shannon_entropy,
        "charset_entropy": charset_entropy,
        "charset_size": charset_size,
        "length": length,
        "char_classes": classes
    }

def calculate_search_space(password: str) -> Dict[str, Any]:
    classes = _get_char_classes(password)
    charset_size = _get_charset_size(classes)
    length = len(password)
    
    # Avoid huge numbers crashing python
    if length > 100:
        length = 100
        
    total = charset_size ** length
    bits = length * math.log2(charset_size) if charset_size > 0 else 0
    
    return {
        "total_combinations": f"{total:.2e}" if total > 1000000 else str(total),
        "bits": bits,
        "charset_size": charset_size,
        "length": length
    }

def format_time(seconds: float) -> str:
    if seconds < 1: return "Instantly"
    if seconds < 60: return f"{int(seconds)} seconds"
    
    minutes = seconds / 60
    if minutes < 60: return f"{int(minutes)} minutes"
    
    hours = minutes / 60
    if hours < 24: return f"{int(hours)} hours"
    
    days = hours / 24
    if days < 30: return f"{int(days)} days"
    
    months = days / 30
    if months < 12: return f"{int(months)} months"
    
    years = months / 12
    if years < 100: return f"{int(years)} years"
    if years < 1000: return f"{int(years/10)*10} years"
    if years < 1000000: return f"{int(years/1000)} thousand years"
    if years < 1000000000: return f"{int(years/1000000)} million years"
    
    return "Forever (> 1B years)"

def estimate_crack_time(password: str) -> Dict[str, Any]:
    classes = _get_char_classes(password)
    charset_size = _get_charset_size(classes)
    length = min(len(password), 50)
    
    total = charset_size ** length
    
    # Attack speeds (guesses per second)
    speeds = {
        "brute_force": 1e9,      # 1 billion/sec
        "dictionary": 1e7,       # 10 million/sec
        "pattern": 1e8,          # 100 million/sec
        "gpu_cluster": 1e11      # 100 billion/sec
    }
    
    result = {}
    for name, speed in speeds.items():
        seconds = total / speed
        # Adjust for dictionary/pattern
        if name == "dictionary" and password.lower() in COMMON_PASSWORDS:
            seconds = 0.01
        
        result[name] = {
            "seconds": seconds,
            "human_readable": format_time(seconds)
        }
        
    return result

def analyze_password(password: str) -> Dict[str, Any]:
    entropy_data = calculate_entropy(password)
    crack_times = estimate_crack_time(password)
    
    bits = entropy_data["charset_entropy"]
    length = len(password)
    
    weaknesses = []
    suggestions = []
    
    # Check weaknesses
    if length < 8:
        weaknesses.append("Password is too short (under 8 characters).")
        suggestions.append("Use at least 12 characters.")
    
    if len(entropy_data["char_classes"]) < 3:
        weaknesses.append("Lacks character variety.")
        suggestions.append("Mix uppercase, lowercase, numbers, and symbols.")
        
    if password.lower() in COMMON_PASSWORDS:
        weaknesses.append("Found in list of common passwords!")
        suggestions.append("Never use a common password.")
        bits = min(bits, 10) # Severely penalize score
        
    # Pattern checks (simple)
    for p in ["123", "qwe", "abc", "password", "admin"]:
        if p in password.lower():
            weaknesses.append(f"Contains common pattern '{p}'.")
            bits = max(0, bits - 10)
            
    # Calculate score 0-100 based on bits of entropy
    # < 40 = weak, > 80 = strong
    score = int(min(max((bits / 100) * 100, 0), 100))
    
    if score < 25: rating = "Very Weak"
    elif score < 50: rating = "Weak"
    elif score < 75: rating = "Fair"
    elif score < 90: rating = "Strong"
    else: rating = "Very Strong"
    
    if not weaknesses:
        suggestions.append("Great password! Consider using a password manager if you aren't already.")
        
    return {
        "score": score,
        "rating": rating,
        "entropy": entropy_data,
        "crack_times": crack_times,
        "weaknesses": weaknesses,
        "suggestions": suggestions
    }
