from collections import Counter
import string
import random
import math
from typing import Dict, List, Any
from scipy import stats
from .crypt_engine import caesar_decrypt

# Standard English letter frequencies (percentages)
ENGLISH_FREQS = {
    'A': 8.167, 'B': 1.492, 'C': 2.782, 'D': 4.253, 'E': 12.702, 'F': 2.228,
    'G': 2.015, 'H': 6.094, 'I': 6.966, 'J': 0.153, 'K': 0.772, 'L': 4.025,
    'M': 2.406, 'N': 6.749, 'O': 7.507, 'P': 1.929, 'Q': 0.095, 'R': 5.987,
    'S': 6.327, 'T': 9.056, 'U': 2.758, 'V': 0.978, 'W': 2.360, 'X': 0.150,
    'Y': 1.974, 'Z': 0.074
}

# Simplified quadgram log probabilities for hill climbing
QUADGRAMS = {
    "TION": -2.1, "NTHE": -2.2, "THER": -2.3, "THAT": -2.4, "OFTH": -2.5,
    "FTHE": -2.6, "THES": -2.7, "WITH": -2.8, "INTH": -2.9, "ATIO": -3.0,
    "OURS": -3.1, "MENT": -3.2, "ENOU": -3.3, "OUGH": -3.4, "THIS": -3.5,
    # Fallback default probability for unknown quadgrams is -10.0
}

# Common words for dictionary attack
COMMON_WORDS = set([
    "THE", "AND", "THAT", "HAVE", "FOR", "NOT", "WITH", "YOU", "THIS",
    "BUT", "HIS", "FROM", "THEY", "WE", "SAY", "HER", "SHE", "OR", "AN",
    "WILL", "MY", "ONE", "ALL", "WOULD", "THERE", "THEIR", "WHAT"
])

def frequency_analysis(text: str) -> Dict[str, Any]:
    text = "".join(c.upper() for c in text if c.isalpha())
    if not text:
        return {"frequencies": {}, "bigrams": {}, "trigrams": {}, "ic": 0}
        
    counts = Counter(text)
    total = sum(counts.values())
    
    # Frequencies (percentages)
    frequencies = {char: (count / total) * 100 for char, count in counts.items()}
    
    # Bigrams
    bigrams_list = [text[i:i+2] for i in range(len(text)-1)]
    bigrams = dict(Counter(bigrams_list).most_common(10))
    
    # Trigrams
    trigrams_list = [text[i:i+3] for i in range(len(text)-2)]
    trigrams = dict(Counter(trigrams_list).most_common(10))
    
    # Index of Coincidence
    # IC = Σ fi(fi-1) / (N(N-1))
    ic = sum(f * (f - 1) for f in counts.values()) / (total * (total - 1)) if total > 1 else 0
    # Normalize IC to English standard (optional, typical english IC is ~0.066)
    
    return {
        "frequencies": frequencies,
        "bigrams": bigrams,
        "trigrams": trigrams,
        "ic": ic
    }

def chi_square_test(text: str, expected: Dict[str, float] = None) -> Dict[str, Any]:
    if expected is None:
        expected = ENGLISH_FREQS
        
    text = "".join(c.upper() for c in text if c.isalpha())
    if not text:
        return {"chi_square": 0, "p_value": 1.0, "is_english": False}
        
    counts = Counter(text)
    total = len(text)
    
    chi_square = 0.0
    for char in string.ascii_uppercase:
        observed = counts.get(char, 0)
        exp = (expected.get(char, 0.001) / 100.0) * total # Convert % to raw count
        chi_square += ((observed - exp) ** 2) / exp
        
    # Degrees of freedom = 25 for alphabet
    p_value = 1.0 - stats.chi2.cdf(chi_square, 25)
    
    # A p-value > 0.05 is typically considered not significantly different from expected
    return {
        "chi_square": chi_square,
        "p_value": p_value,
        "is_english": p_value > 0.01 
    }

def score_text_quadgrams(text: str) -> float:
    score = 0.0
    for i in range(len(text) - 3):
        quad = text[i:i+4]
        score += QUADGRAMS.get(quad, -10.0)
    return score

def _decrypt_sub(ciphertext: str, key: str) -> str:
    mapping = {key[i]: chr(i + ord('A')) for i in range(26)}
    return "".join(mapping.get(c, c) for c in ciphertext)

def hill_climb_attack(ciphertext: str, max_iterations: int = 5000) -> Dict[str, Any]:
    clean_text = "".join(c.upper() for c in ciphertext if c.isalpha())
    
    # Initial key based on frequency analysis vs english
    counts = Counter(clean_text)
    sorted_chars = [c for c, _ in counts.most_common()]
    for c in string.ascii_uppercase:
        if c not in sorted_chars:
            sorted_chars.append(c)
            
    english_order = "ETAOINSHRDLCUMWFGYPBVKJXQZ"
    
    # Create initial key: map most common cipher char to 'E', etc.
    # Inverse map: English -> Cipher
    current_key_list = ['A'] * 26
    for c, e in zip(sorted_chars, english_order):
        current_key_list[ord(e) - ord('A')] = c
        
    current_key = "".join(current_key_list)
    best_score = score_text_quadgrams(_decrypt_sub(clean_text, current_key))
    best_key = current_key
    
    convergence = []
    
    for i in range(max_iterations):
        # Swap two letters
        idx1, idx2 = random.sample(range(26), 2)
        new_key_list = list(best_key)
        new_key_list[idx1], new_key_list[idx2] = new_key_list[idx2], new_key_list[idx1]
        new_key = "".join(new_key_list)
        
        decrypted = _decrypt_sub(clean_text, new_key)
        score = score_text_quadgrams(decrypted)
        
        if score > best_score:
            best_score = score
            best_key = new_key
            
        if i % (max_iterations // 20) == 0:
            convergence.append({
                "iteration": i,
                "score": best_score,
                "sample": _decrypt_sub(ciphertext[:30], best_key)
            })
            
    final_plaintext = _decrypt_sub(ciphertext, best_key)
    
    return {
        "best_key": best_key,
        "best_plaintext": final_plaintext,
        "best_score": best_score,
        "convergence": convergence
    }

def dictionary_attack_caesar(ciphertext: str) -> Dict[str, Any]:
    results = []
    
    for shift in range(26):
        decrypted = caesar_decrypt(ciphertext, shift)["plaintext"]
        words = decrypted.upper().split()
        
        words_found = 0
        for word in words:
            clean_word = "".join(c for c in word if c.isalpha())
            if clean_word in COMMON_WORDS:
                words_found += 1
                
        # Score is number of common words found + bonus for chi-square
        score = words_found * 10
        
        if words_found > 0:
            results.append({
                "shift": shift,
                "plaintext": decrypted,
                "score": score,
                "english_words_found": words_found
            })
            
    # Sort by score descending
    results.sort(key=lambda x: x["score"], reverse=True)
    
    return {"results": results}

def pattern_analysis(text: str) -> Dict[str, Any]:
    text = "".join(c.upper() for c in text if c.isalpha())
    
    # Find repeated n-grams and distances
    def find_repeats(n: int):
        repeats = {}
        distances = []
        for i in range(len(text) - n + 1):
            ngram = text[i:i+n]
            if text.count(ngram) > 1 and ngram not in repeats:
                repeats[ngram] = text.count(ngram)
                
                # Find all indices of this ngram
                indices = [j for j in range(len(text) - n + 1) if text[j:j+n] == ngram]
                for k in range(len(indices) - 1):
                    distances.append(indices[k+1] - indices[k])
                    
        return dict(sorted(repeats.items(), key=lambda x: x[1], reverse=True)[:10]), distances

    bigrams, dist2 = find_repeats(2)
    trigrams, dist3 = find_repeats(3)
    
    all_distances = dist2 + dist3
    
    # Kasiski: find common factors of distances
    factors = []
    for d in all_distances:
        for i in range(2, min(d, 20)):
            if d % i == 0:
                factors.append(i)
                
    if factors:
        estimated_key_length = Counter(factors).most_common(1)[0][0]
    else:
        estimated_key_length = 1
        
    return {
        "repeated_bigrams": bigrams,
        "repeated_trigrams": trigrams,
        "kasiski_distances": list(set(all_distances))[:10],
        "estimated_key_length": estimated_key_length
    }
