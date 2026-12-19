import re
from prep import prep
LETTER=re.compile('[\u0a15-\u0a39\u0a59-\u0a5e]')
# From the owner's listening notes (2026-12-19): a final sihari or aunkar is normally NOT said in Gurbani words
# (ਸੋਚਿ, ਨਾਲਿ, ਸਚੁ, ਜਾਨਿ, ਹਰਿ, ਵਿਣਾਸੁ, ਨਿਰੰਜਨੁ). A word of one consonant + vowel (ਕਿ) keeps it.
# Exceptions (a case ending said as -e, or a compound whose inner sihari is silent) are respelled by hand.
KEEP={'ਹੁਕਮਿ':'ਹੁਕਮਿ','ਹਰਿਮੰਦਰ':'ਹਰਮੰਦਰ'}
def word(w):
    if w in KEEP: return KEEP[w]
    if w[-1:] in ('ਿ','ੁ') and len(LETTER.findall(w))>=2: w=w[:-1]
    if w.endswith('ਹ') is False and False: pass
    return w
def prep2(t):
    return ' '.join(word(w) for w in prep(t).split(' '))
