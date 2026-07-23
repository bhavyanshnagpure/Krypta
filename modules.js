window.CryptoModules = [
  {
    id: 1,
    level: "Basic",
    title: "1. The Concept of Secrecy",
    content: "Cryptography is the science of keeping information secret. Imagine you want to send a locked box to a friend, but anyone can intercept it. If you both have a copy of the key, your friend can open it safely. In cryptography, the box is your message (plaintext), and the key is a secret rule used to scramble it (ciphertext)."
  },
  {
    id: 2,
    level: "Basic",
    title: "2. The Caesar Cipher",
    content: "Used by Julius Caesar, this is one of the simplest encryption techniques. It's a substitution cipher where each letter in the plaintext is replaced by a letter some fixed number of positions down the alphabet. For example, with a shift of 1, A would be replaced by B, B would become C, and so on."
  },
  {
    id: 3,
    level: "Basic",
    title: "3. Frequency Analysis",
    content: "If you just shift letters (like the Caesar Cipher), the underlying language's patterns remain. In English, 'E' is the most common letter. If 'X' is the most common letter in a ciphertext, 'X' is probably 'E'. This technique, discovered by Al-Kindi in the 9th century, broke all simple substitution ciphers."
  },
  {
    id: 4,
    level: "Basic",
    title: "4. The Vigenère Cipher",
    content: "To defeat frequency analysis, the Vigenère cipher uses a keyword to shift letters by different amounts. If your keyword is 'CAT' (shifts: C=2, A=0, T=19), the first letter of your message is shifted by 2, the second by 0, the third by 19, then it repeats. This flattens the frequency distribution."
  },
  {
    id: 5,
    level: "Intermediate",
    title: "5. One-Time Pad",
    content: "The One-Time Pad is the only truly unbreakable cipher in existence. It requires a random key that is exactly as long as the message itself, never reused, and kept completely secret. Because every letter is shifted by a truly random amount, the ciphertext contains no patterns at all."
  },
  {
    id: 6,
    level: "Intermediate",
    title: "6. Mechanical Encryption (The Enigma)",
    content: "During WWII, the Germans used the Enigma machine. It used a series of electromechanical rotors to change the substitution alphabet with every single keypress. Typing 'A' might output 'K' the first time, and 'T' the next time. It was cracked by Alan Turing and his team at Bletchley Park using early computers."
  },
  {
    id: 7,
    level: "Intermediate",
    title: "7. The Key Distribution Problem",
    content: "For thousands of years, cryptography had a fatal flaw: how do you get the secret key to your friend without someone intercepting it? If you can securely meet to share a key, why not just share the message? This paradox haunted cryptographers until the 1970s."
  },
  {
    id: 8,
    level: "Intermediate",
    title: "8. Diffie-Hellman Key Exchange",
    content: "In 1976, Whitfield Diffie and Martin Hellman solved the key distribution problem. Using modular arithmetic (clock math), two people can publicly exchange numbers and mix them with their own secret numbers to independently arrive at the exact same shared secret, even if a spy is watching everything!"
  },
  {
    id: 9,
    level: "Intermediate",
    title: "9. Public Key Cryptography (Asymmetric)",
    content: "Instead of one shared key, you have two mathematically linked keys: a Public Key and a Private Key. You share your Public Key with the world. Anyone can use it to lock a box (encrypt a message) and send it to you. But ONLY your Private Key can unlock it."
  },
  {
    id: 10,
    level: "Advanced",
    title: "10. RSA Algorithm",
    content: "RSA (Rivest-Shamir-Adleman) is the most famous public-key system. It relies on the mathematical fact that it's very easy to multiply two large prime numbers together, but incredibly difficult for a computer to factor the result back into the original primes. This one-way function powers internet security."
  },
  {
    id: 11,
    level: "Advanced",
    title: "11. Hash Functions",
    content: "A hash function is like a digital fingerprint machine. It takes any amount of data (a password, a file) and squashes it into a fixed-length string of characters (like SHA-256). You can't reverse a hash to get the file back, and changing even one pixel of an image completely changes its hash."
  },
  {
    id: 12,
    level: "Advanced",
    title: "12. Digital Signatures",
    content: "By reversing the Public Key concept, you can 'sign' a document. You hash a document and encrypt the hash with your Private Key. Anyone can use your Public Key to decrypt it and verify the hash matches the document. This proves two things: You wrote it (Authentication), and it hasn't been altered (Integrity)."
  },
  {
    id: 13,
    level: "Advanced",
    title: "13. Symmetric Block Ciphers (AES)",
    content: "Public Key cryptography is amazing but slow. In practice, we use it just to securely exchange a temporary 'session key'. Then, we switch to a fast symmetric algorithm like AES (Advanced Encryption Standard). AES encrypts data in fixed 'blocks' using complex rounds of substitution and permutation."
  },
  {
    id: 14,
    level: "Advanced",
    title: "14. Perfect Forward Secrecy",
    content: "If a spy records your encrypted internet traffic today and steals your private key 10 years from now, can they decrypt the old traffic? Not if you use Perfect Forward Secrecy! PFS ensures that a unique, temporary key is generated for every single session. Compromising a long-term key doesn't compromise past sessions."
  },
  {
    id: 15,
    level: "Advanced",
    title: "15. Quantum Cryptography Threat",
    content: "Quantum computers use qubits to perform calculations in ways classical computers can't. A sufficiently powerful quantum computer running Shor's Algorithm could easily factor the massive prime numbers that secure RSA and Diffie-Hellman. The world is currently racing to develop 'Post-Quantum Cryptography' before this happens!"
  }
];
