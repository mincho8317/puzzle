# 여섯 곡. 한 마디를 팔분음표로 쪼개 적는다. '-' 이어짐, '.' 쉼
S={}
S['uke']=dict(n='산책 우쿨렐레',d='휘파람과 우쿨렐레. 밝고 느긋해요',bpm=108,sw=.16,ch='C G Am F C G F G C E7 Am F C G C C',mel='''G5 - E5 - C5 - D5 E5|D5 - - - B4 - - -|C5 - E5 - A5 - G5 E5|F5 - - - - - . .|G5 - E5 - C5 - D5 E5|D5 - G5 - - - D5 -|C5 - A4 - C5 - D5 -|B4 - - - . . G4 -
C5 - C5 D5 E5 - G5 -|G#5 - - - E5 - D5 -|C5 - E5 - A5 - - -|A5 - G5 - F5 - C5 -|E5 - - - G5 - E5 -|D5 - D5 E5 D5 - B4 -|C5 - - - E5 - G5 -|C5 - - - . . . .''')
S['wood']=dict(n='통통 실로폰',d='실로폰과 첼로, 우드블록. 장난스러워요',bpm=124,sw=0,ch='F Dm Bb C F Dm Gm C Bb C Am Dm Gm C F F',mel='''C5 . F5 . A5 . F5 .|D5 . . F5 . . A5 .|Bb5 . A5 . F5 . D5 .|E5 . G5 . . . . .|C5 . F5 . A5 . C6 .|A5 . . F5 . . D5 .|G5 . Bb5 . A5 . G5 .|E5 . C5 . . . . .
D5 D5 . F5 . Bb5 . .|E5 E5 . G5 . C6 . .|C6 . A5 . E5 . A5 .|F5 . . . D5 . F5 .|G5 . G5 A5 Bb5 . G5 .|E5 . C5 . E5 . G5 .|F5 . A5 . F5 . C5 .|F5 . . . . . . .''')
S['piano']=dict(n='포근한 피아노',d='실제 피아노와 현악기. 조용하고 차분해요',bpm=80,sw=0,ch='G D Em C G Bm C D Em Bm C G Am D G G',mel='''B4 - - - D5 - - -|A4 - - - - - F#4 -|G4 - - - B4 - E5 -|E5 - D5 - C5 - - -|B4 - - - D5 - G5 -|F#5 - - - D5 - - -|E5 - D5 - C5 - E5 -|D5 - - - - - - -
G5 - - - F#5 - E5 -|D5 - - - B4 - - -|C5 - E5 - G5 - E5 -|D5 - - - - - B4 -|C5 - - - B4 - A4 -|A4 - - - F#4 - A4 -|G4 - - - - - - -|- - - - . . . .''')
S['lofi']=dict(n='느긋한 로파이',d='전자 피아노와 부드러운 드럼. 카페 같아요',bpm=76,sw=.2,ch='CM7 Am7 Dm7 G7 CM7 Am7 Dm7 G7 FM7 Em7 Dm7 CM7 FM7 Em7 Dm7 G7',mel='''E5 - - G5 - - D5 -|C5 - - - - - . .|F5 - - E5 - - C5 -|D5 - - - B4 - - -|E5 - G5 - - B5 - -|A5 - - G5 - - E5 -|F5 - E5 - D5 - C5 -|D5 - - - - - . .
A5 - - - G5 - E5 -|G5 - - - - - . .|F5 - - - E5 - C5 -|E5 - - - - - . .|C5 - E5 - A5 - - -|G5 - - E5 - - D5 -|C5 - - - D5 - F5 -|D5 - - - - - . .''')
S['box']=dict(n='꿈꾸는 오르골',d='오르골 왈츠. 동화 같아요',bpm=96,sw=0,ch='D A Bm F#m G D G A D A Bm F#m G A D D',mel='''F#5 - - - A5 -|E5 - - - - -|D5 - F#5 - B5 -|A5 - - - - -|B5 - A5 - G5 -|F#5 - - - D5 -|G5 - B5 - G5 -|A5 - - - - -
D6 - - - A5 -|C#6 - - - A5 -|B5 - A5 - F#5 -|A5 - - - - -|G5 - F#5 - E5 -|E5 - - - C#5 -|D5 - - - - -|- - - - . .''')
S['chip']=dict(n='신나는 오락실',d='옛날 게임기 소리. 빠르고 경쾌해요',bpm=132,sw=0,ch='C C F F G G C C Am Em F C F G C C',mel='''C5 . E5 . G5 . E5 .|C6 . G5 . E5 . G5 .|A5 . F5 . C5 . F5 .|A5 - - - G5 . F5 .|D5 . G5 . B5 . G5 .|D6 . B5 . G5 . F5 .|E5 . G5 . C6 - - -|. . G5 . E5 . C5 .
A5 - - . E5 . A5 .|G5 - - . E5 . B4 .|F5 . A5 . C6 . A5 .|G5 - - - E5 . . .|A5 . A5 . G5 . F5 .|G5 . G5 . F5 . D5 .|C5 . E5 . G5 . C6 .|C6 - - - . . . .''')
# 통통 실로폰을 닮은 네 곡. 조금 더 신나게
S['hop']=dict(n='깡충깡충',d='통통 튀는 셔플 리듬에 손뼉. 폴짝폴짝 뛰는 느낌이에요',bpm=132,sw=.3,ch='G Em C D G Em Am D C D Bm Em Am D G G',mel='''G5 . B5 D6 . B5 G5 .|E5 . G5 B5 . G5 E5 .|C5 . E5 G5 . E5 C6 .|A5 . F#5 . D5 . . .|G5 . B5 D6 . B5 G5 .|B5 . G5 E5 . G5 B5 .|C6 . B5 A5 . E5 A5 .|F#5 . A5 . D6 . . .
E6 . C6 . G5 . C6 .|D6 . A5 . F#5 . A5 .|B5 . F#5 . D5 . F#5 .|G5 . . B5 . . E5 .|A5 . C6 . E6 . C6 .|D6 . C6 . A5 . F#5 .|G5 . B5 . D6 . B5 .|G5 . G5 . G5 . . .''')
S['march']=dict(n='꼬마 행진',d='실로폰에 튜바와 작은북. 장난감 병정 같아요',bpm=126,sw=0,ch='C C F G C Am Dm G F C G Am F G C C',mel='''E5 . E5 F5 G5 . E5 .|C6 . G5 . E5 . G5 .|A5 . A5 G5 F5 . A5 .|G5 . . . D5 E5 F5 .|E5 . E5 F5 G5 . C6 .|E6 . C6 . A5 . C6 .|D6 . A5 . F5 . A5 .|G5 . B5 . G5 . . .
F5 F5 A5 . C6 . A5 .|G5 G5 E5 . G5 . C6 .|B5 . G5 . D6 . B5 .|C6 . A5 . E5 . . .|A5 . C6 . F6 . C6 .|D6 . B5 . G5 . B5 .|C6 . G5 . E5 . G5 .|C6 . C6 . C6 . . .''')
S['samba']=dict(n='실로폰 소풍',d='엇박 실로폰에 우쿨렐레와 셰이커. 여름 나들이 같아요',bpm=134,sw=0,ch='D Bm G A D Bm Em A G A F#m Bm Em A D D',mel='''F#5 . A5 . . F#5 . A5|B5 . . A5 . F#5 . .|B5 . D6 . . B5 . G5|A5 . . . E5 . A5 .|F#5 . A5 . . D6 . A5|B5 . . D6 . B5 . F#5|G5 . B5 . . E6 . B5|C#6 . . A5 . . . .
D6 . B5 . G5 . . B5|C#6 . A5 . E5 . . A5|C#6 . A5 . F#5 . . A5|B5 . . . D6 . B5 .|E6 . . D6 . B5 . G5|A5 . C#6 . . E6 . C#6|D6 . A5 . . F#5 . A5|D6 . . D6 . . . .''')
S['sneak']=dict(n='살금살금 총총',d='단조 실로폰에 바쁜 첼로. 몰래 도망가는 느낌이에요',bpm=138,sw=0,ch='Am Am Dm E Am F Dm E C G Am F Dm E Am Am',mel='''A5 . E5 . A5 . C6 .|C6 . B5 A5 . E5 . .|D6 . A5 . F5 . A5 .|G#5 . B5 . E5 . . .|A5 . E5 . A5 . C6 .|C6 . A5 F5 . A5 . .|D6 . C6 . A5 . F5 .|E5 . G#5 . B5 . . .
C6 . C6 . E6 . C6 .|B5 . B5 . D6 . B5 .|A5 . A5 . C6 . A5 .|F5 . A5 . C6 . . .|D6 . F6 . D6 . A5 .|B5 . E6 . B5 . G#5 .|A5 . C6 . E6 . C6 .|A5 . . . A5 . . .''')
