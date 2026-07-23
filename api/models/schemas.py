from pydantic import BaseModel, ConfigDict, Field
from typing import Optional, Any, List, Dict

class CipherRequest(BaseModel):
    text: str
    cipher: str
    key: Any
    action: str = 'encrypt'

class CipherResponse(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    result: str
    steps: list = []
    key_info: dict = {}

class FrequencyRequest(BaseModel):
    text: str

class FrequencyResponse(BaseModel):
    frequencies: dict
    bigrams: dict
    trigrams: dict
    ic: float

class ChiSquareRequest(BaseModel):
    text: str

class ChiSquareResponse(BaseModel):
    chi_square: float
    p_value: float
    is_english: bool

class HillClimbRequest(BaseModel):
    ciphertext: str
    max_iterations: int = 5000

class HillClimbResponse(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    best_key: str
    best_plaintext: str
    best_score: float
    convergence: list

class PasswordRequest(BaseModel):
    password: str

class PasswordResponse(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    score: int
    rating: str
    entropy: dict
    crack_times: dict
    weaknesses: List[str]
    suggestions: List[str]

class PasswordEntropyResponse(BaseModel):
    shannon_entropy: float
    charset_entropy: float
    charset_size: int
    length: int
    char_classes: List[str]

class PasswordEstimationResponse(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    brute_force: dict
    dictionary: dict
    pattern: dict
    gpu_cluster: dict

class EntropyRequest(BaseModel):
    text: str

class EntropyResponse(BaseModel):
    entropy: float
    max_entropy: float
    frequencies: dict
    redundancy: float

class ModularRequest(BaseModel):
    a: int
    b: int
    m: int
    operation: str

class ModularResponse(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    result: Any
    steps: list
    formula: str

class PrimeRequest(BaseModel):
    limit: int = 100

class PrimeResponse(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    primes: list
    sieve_steps: list

class KeySpaceRequest(BaseModel):
    cipher: str

class KeySpaceResponse(BaseModel):
    keyspace_size: str
    log2_size: float
    description: str

class ComplexityResponse(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    models: list

class TimelineEvent(BaseModel):
    year: int
    title: str
    description: str
    significance: str
    era: str

class ChallengeData(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    id: str
    title: str
    description: str
    difficulty: str
    type: str
    data: dict
    hint: str

class QuizQuestion(BaseModel):
    id: str
    question: str
    options: List[str]
    correct: int
    hint: str
    explanation: str
    category: str
    difficulty: str

class AIRequest(BaseModel):
    type: str # 'password' | 'cipher' | 'message' | 'challenge'
    data: dict
    beginner_mode: bool = False

class AIResponse(BaseModel):
    summary: str
    analysis: str
    recommendations: str
    mathematical_insights: str
    interesting_fact: str

class FactRequest(BaseModel):
    action: str
    cipher: str
    beginner_mode: bool = False

class FactResponse(BaseModel):
    fact: str

class MissionRequest(BaseModel):
    topic: str
    difficulty: str
    beginner_mode: bool = False

class MissionResponse(BaseModel):
    title: str
    story: str
    ciphertext: str
    difficulty: str
    goal: str

