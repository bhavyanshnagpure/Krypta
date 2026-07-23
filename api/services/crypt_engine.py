import string
import random
from typing import Dict, List, Any, Optional

# --- Caesar Cipher ---

def caesar_encrypt(plaintext: str, shift: int) -> Dict[str, Any]:
    shift = shift % 26
    ciphertext = []
    steps = []
    
    for i, char in enumerate(plaintext):
        if char.isalpha():
            base = ord('A') if char.isupper() else ord('a')
            shifted = (ord(char) - base + shift) % 26
            new_char = chr(base + shifted)
            ciphertext.append(new_char)
            steps.append({
                "char": char,
                "position": ord(char) - base,
                "shift": shift,
                "result": new_char,
                "rule": f"({ord(char) - base} + {shift}) mod 26 = {shifted}"
            })
        else:
            ciphertext.append(char)
            steps.append({
                "char": char,
                "result": char,
                "rule": "Non-alphabetic character preserved"
            })
            
    return {
        "ciphertext": "".join(ciphertext),
        "steps": steps,
        "key_info": {"shift": shift}
    }

def caesar_decrypt(ciphertext: str, shift: int) -> Dict[str, Any]:
    # Decryption is just encryption with negative shift
    result = caesar_encrypt(ciphertext, -shift)
    # Rename 'ciphertext' to 'plaintext'
    result["plaintext"] = result.pop("ciphertext")
    return result

# --- Vigenère Cipher ---

def _prepare_vigenere_key(plaintext: str, key: str) -> str:
    key = "".join(c.upper() for c in key if c.isalpha())
    if not key:
        return "A" * len(plaintext)
    
    key_stream = []
    key_idx = 0
    for char in plaintext:
        if char.isalpha():
            key_stream.append(key[key_idx % len(key)])
            key_idx += 1
        else:
            key_stream.append(" ") # Placeholder for alignment
            
    return "".join(key_stream)

def vigenere_encrypt(plaintext: str, key: str) -> Dict[str, Any]:
    key_stream = _prepare_vigenere_key(plaintext, key)
    ciphertext = []
    steps = []
    
    for p_char, k_char in zip(plaintext, key_stream):
        if p_char.isalpha():
            base_p = ord('A') if p_char.isupper() else ord('a')
            val_p = ord(p_char) - base_p
            val_k = ord(k_char) - ord('A')
            
            shifted = (val_p + val_k) % 26
            new_char = chr(base_p + shifted)
            
            ciphertext.append(new_char)
            steps.append({
                "char": p_char,
                "key_char": k_char,
                "shift": val_k,
                "result": new_char,
                "rule": f"({val_p} + {val_k}) mod 26 = {shifted}"
            })
        else:
            ciphertext.append(p_char)
            steps.append({
                "char": p_char,
                "key_char": "",
                "shift": 0,
                "result": p_char,
                "rule": "Non-alphabetic character preserved"
            })
            
    return {
        "ciphertext": "".join(ciphertext),
        "steps": steps,
        "key_info": {"key_stream": key_stream}
    }

def vigenere_decrypt(ciphertext: str, key: str) -> Dict[str, Any]:
    key_stream = _prepare_vigenere_key(ciphertext, key)
    plaintext = []
    steps = []
    
    for c_char, k_char in zip(ciphertext, key_stream):
        if c_char.isalpha():
            base_c = ord('A') if c_char.isupper() else ord('a')
            val_c = ord(c_char) - base_c
            val_k = ord(k_char) - ord('A')
            
            shifted = (val_c - val_k) % 26
            new_char = chr(base_c + shifted)
            
            plaintext.append(new_char)
            steps.append({
                "char": c_char,
                "key_char": k_char,
                "shift": -val_k,
                "result": new_char,
                "rule": f"({val_c} - {val_k}) mod 26 = {shifted}"
            })
        else:
            plaintext.append(c_char)
            steps.append({
                "char": c_char,
                "key_char": "",
                "shift": 0,
                "result": c_char,
                "rule": "Non-alphabetic character preserved"
            })
            
    return {
        "plaintext": "".join(plaintext),
        "steps": steps,
        "key_info": {"key_stream": key_stream}
    }

# Only Caesar and Vigenere are supported.
