import re,unicodedata
from num2words import num2words
NOM=dict(b='bé',c='cé',d='dé',e='eu',f='effe',g='gé',h='ache',k='ka',l='elle',m='emme',n='enne',p='pé',r='erre',s='esse',t='té',u='u',v='vé',x='ixe',y='i grec',z='zède')
def parler(t):
    t=t.replace('’',"'").replace('\u00a0',' ').replace('\u202f',' ')
    t=t.replace('LU','L U').replace('ALPES','Alpes').replace('Gauss-Seidel','Gausse Zaïdèle').replace('(0,0)','zéro, zéro').replace('0/0','zéro sur zéro').replace(' - ',' ')
    t=re.sub(r'\bGauss\b','Gausse',t)
    t=re.sub(r'(\d) (?=\d{3}(?!\d))',r'\1',t)
    t=re.sub(r'virgule (0+)(\d*)',lambda m:'virgule '+'zéro '*len(m[1])+m[2],t)
    t=re.sub(r'\d+',lambda m:num2words(int(m[0]),lang='fr'),t)
    def L(m):
        c=m[1]
        if c in 'aAàÀ': return m[0]
        if c=='y' and re.search(r"(?:[Ii]l |n')$",t[:m.start()]) and t[m.end():].startswith(' a'): return m[0]
        return NOM.get(c.lower(),c)
    t=re.sub(r"(?<![\w'])([^\W\d_])(?![\w'])",L,t)
    return re.sub(r'\s+',' ',t).strip()
def comparer(t):
    "forme commune pour comparer texte voulu et texte reconnu"
    t=parler(t.replace('²',' au carré').replace('³',' au cube').replace('=',' égale ').replace('+',' plus ').replace('%',' pour cent').replace('×',' fois ').replace('/',' sur '))
    t=unicodedata.normalize('NFD',t.lower()); t=''.join(c for c in t if unicodedata.category(c)!='Mn')
    t=re.sub(r'gau?s*e? ?[sz](a[iy]|ey|ei|y)de?l+e?s?','gausezaidele',t); t=re.sub(r'\bgaus*e?\b|\bgos+e?\b','gause',t)
    t=re.sub(r"[^a-z]+",' ',t)
    return re.sub(r'(.)\1+',r'\1',t.replace(' ',''))
