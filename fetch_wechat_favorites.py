#!/usr/bin/env python3
"""微信收藏文章批量抓取工具
用法: python fetch_wechat_favorites.py urls.txt
      python fetch_wechat_favorites.py --url URL1 URL2 ...
"""
import subprocess, re, html, os, sys, time, glob

OUT_DIR = r"_extracted\wechat_batch"
SHORT_PREFIX = "https://mp.weixin.qq.com/s/"

def extract_short_url(url):
    """从完整分享链接中提取短链接，避免反爬"""
    match = re.search(r'/s/([^?&]+)', url)
    return SHORT_PREFIX + match.group(1) if match else url

def fetch_article(url):
    """抓取单篇文章，返回(title, text)"""
    short_url = extract_short_url(url)
    result = subprocess.run(['curl', '-L', '--connect-timeout', '20',
        '-H', 'User-Agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        '-H', 'Accept: text/html,application/xhtml+xml',
        '-H', 'Accept-Language: zh-CN,zh;q=0.9,en;q=0.8',
        short_url], capture_output=True, text=True, timeout=30)
    raw = result.stdout

    # Extract title
    title_match = re.search(r'<title>(.+?)</title>', raw)
    title = html.unescape(title_match.group(1)).strip() if title_match else 'Unknown'

    # Extract body
    body_match = re.search(r'<div class=\"rich_media_content[^\"]*\"[^>]*>(.*?)</div>\s*<script', raw, re.DOTALL)
    text = ''
    if body_match:
        body = body_match.group(1)
        text = re.sub(r'<[^>]+>', '\n', body)
        text = html.unescape(text)
        lines = [l.strip() for l in text.split('\n') if l.strip()]
        text = '\n'.join(lines)

    if not text and len(raw) > 500:
        text = re.sub(r'<script[^>]*>.*?</script>', '', raw, flags=re.DOTALL)
        text = re.sub(r'<style[^>]*>.*?</style>', '', text, flags=re.DOTALL)
        text = re.sub(r'<[^>]+>', '\n', text)
        text = html.unescape(text)
        lines = [l.strip() for l in text.split('\n') if l.strip() and len(l.strip()) > 10]
        text = '\n'.join(lines[:150])

    return title, text, short_url

def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    urls = []

    if len(sys.argv) > 1 and sys.argv[1].endswith('.txt'):
        with open(sys.argv[1], 'r', encoding='utf-8') as f:
            urls = [l.strip() for l in f if l.strip() and 'mp.weixin' in l]
    elif len(sys.argv) > 2 and sys.argv[1] == '--url':
        urls = sys.argv[2:]
    else:
        print("用法: python fetch_wechat_favorites.py urls.txt")
        print("      python fetch_wechat_favorites.py --url URL1 URL2 ...")
        sys.exit(1)

    idx = len(glob.glob(f'{OUT_DIR}/art_*.txt'))
    ok, fail = 0, 0

    for i, url in enumerate(urls):
        time.sleep(2)  # 间隔2秒避免被微信封禁
        try:
            title, text, short_url = fetch_article(url)
            idx += 1
            fname = f'art_{idx:03d}.txt'
            with open(os.path.join(OUT_DIR, fname), 'w', encoding='utf-8') as f:
                f.write(f'{title}\n{short_url}\n\n{text}')
            print(f'[{len(text):5d}c] OK  {title[:60]}')
            ok += 1
        except Exception as e:
            print(f'[      ] FAIL {str(e)[:50]}')
            fail += 1

    total = len(glob.glob(f'{OUT_DIR}/art_*.txt'))
    total_kb = sum(os.path.getsize(f) for f in glob.glob(f'{OUT_DIR}/art_*.txt')) / 1024
    print(f'\n=== 完成 ===')
    print(f'本次: {ok} 成功, {fail} 失败')
    print(f'总计: {total} 篇, {total_kb:.0f}KB')
    print(f'输出: {OUT_DIR}/')

if __name__ == '__main__':
    main()
