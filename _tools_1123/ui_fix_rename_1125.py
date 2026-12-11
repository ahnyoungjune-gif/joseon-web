import os
d = r'C:\game project\조선입지전\_UI확정_1125'
files = sorted(os.listdir(d))
by_size = {os.path.getsize(os.path.join(d, f)): f for f in files}
want = {
    3013329: '00_첫화면_L6_반짝이지움.png',
    3119306: '00_첫화면_L6_원본.png',
    125781: '01_새로시작_제미나이1.jpg',
    325878: '02_이어하기_피그마7.jpg',
    353815: '03_설정_피그마9.jpg',
    324197: '11_초상_피그마5.jpg',
    322587: '12_직업_피그마8.jpg',
    3374616: '13_기본정보_피그마1_시대뺌.png',
    305290: '14_기억기술_피그마2_원본.jpg',
    3434082: '14_기억기술_피그마2_초상뺌.png',
    289611: '15_소지물품_피그마2.jpg',
    311230: '16_능력치_피그마7.jpg',
    105496: '20_청년초상_지피티2_원본.jpg',
}
for size, new in want.items():
    old = by_size.get(size)
    if old and old != new:
        os.rename(os.path.join(d, old), os.path.join(d, new))
for f in sorted(os.listdir(d)):
    print(f.encode('utf-8').decode('utf-8', 'replace'))
