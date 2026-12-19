import re
def prep(t):
    """Gurbani-only signs the models lack, written as the modern letters they stand for (same for every candidate)."""
    t=t.replace('ੴ','ਇਕ ਓਅੰਕਾਰ ').replace('ੑ','੍ਹ').replace('ਁ','ਂ').replace('।','.')
    t=re.sub('ੲ([ਿੀੇ])?',lambda m:{'ਿ':'ਇ','ੀ':'ਈ','ੇ':'ਏ',None:'ਇ'}[m.group(1)],t)
    t=re.sub('ੳ([ੁੂੋ])?',lambda m:{'ੁ':'ਉ','ੂ':'ਊ','ੋ':'ਓ',None:'ਉ'}[m.group(1)],t)
    return t.replace('ੵ','੍ਯ')
