"""案例相似度检索工具
基于20个结构化案例(YAML frontmatter)→加权特征向量→相似度排序
"""
import os, yaml, re

CASES_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
                          "examples", "cases")

def load_all_cases():
    """加载所有案例的YAML frontmatter"""
    cases = []
    for f in sorted(os.listdir(CASES_DIR)):
        if not f.endswith('.md'): continue
        with open(os.path.join(CASES_DIR, f), 'r', encoding='utf-8') as fh:
            content = fh.read()
        if not content.startswith('---'): continue
        try:
            end = content.index('---', 3)
            fm = yaml.safe_load(content[3:end])
            fm['_file'] = f
            cases.append(fm)
        except: pass
    return cases

def similarity_score(case, query_features):
    """计算加权相似度"""
    score = 0
    # 诊断类型匹配 (权重5)
    if query_features.get('diagnosis') and case.get('diagnosis'):
        if any(kw in str(case['diagnosis']).lower() for kw in query_features['diagnosis'].lower().split()):
            score += 5
    # 疼痛部位
    if query_features.get('location') and case.get('type'):
        loc_map = {'lbp': 'lbp', '下背': 'lbp', '腰': 'lbp', 'neck': 'np', '颈': 'np',
                   'knee': 'koa', '膝': 'koa', 'shoulder': 'sp', '肩': 'sp'}
        for k, v in loc_map.items():
            if k in str(query_features['location']).lower() and v in str(case['type']).lower():
                score += 4
    # ODI
    if query_features.get('odi') and case.get('odi'):
        odi_diff = abs(query_features['odi'] - case['odi'])
        if odi_diff < 10: score += 3
        elif odi_diff < 20: score += 2
        elif odi_diff < 30: score += 1
    # 年龄
    if query_features.get('age') and case.get('age'):
        age_diff = abs(query_features['age'] - case['age'])
        if age_diff < 10: score += 2
        elif age_diff < 20: score += 1
    # 风险等级
    if query_features.get('risk_level') and case.get('risk_level'):
        if query_features['risk_level'] == case['risk_level']: score += 2
    # 黄旗
    if query_features.get('yellow_flags') and case.get('yellow_flags'):
        shared = set(query_features['yellow_flags']) & set(case.get('yellow_flags', []))
        score += len(shared)
    return score

def find_similar_cases(query_text="", query_features=None, top_n=5):
    """
    query_text: 自由文本描述
    query_features: dict with keys like diagnosis, odi, age, risk_level, location, yellow_flags
    """
    if query_features is None:
        query_features = {}
        # 从文本中提取简单特征
        t = query_text.lower()
        if re.search(r'腰|背|lbp|lumbar', t): query_features['location'] = 'lbp'
        elif re.search(r'颈|neck|cervical', t): query_features['location'] = 'neck'
        elif re.search(r'膝|knee', t): query_features['location'] = 'knee'
        elif re.search(r'肩|shoulder', t): query_features['location'] = 'shoulder'
        odi_match = re.search(r'ODI[:\s]*(\d+)', t, re.IGNORECASE)
        if odi_match: query_features['odi'] = int(odi_match.group(1))
        age_match = re.search(r'(\d{2})\s*岁', t)
        if age_match: query_features['age'] = int(age_match.group(1))

    cases = load_all_cases()
    scored = []
    for case in cases:
        s = similarity_score(case, query_features)
        if s > 0:
            scored.append((s, case))

    scored.sort(key=lambda x: x[0], reverse=True)
    top = scored[:top_n]

    return {
        "query_features": query_features,
        "total_cases": len(cases),
        "matches": [
            {
                "score": s,
                "case_id": c.get('id', '?'),
                "diagnosis": c.get('diagnosis', '?'),
                "type": c.get('type', '?'),
                "risk_level": c.get('risk_level', '?'),
                "odi": c.get('odi'),
                "age": c.get('age'),
                "sex": c.get('sex', '?'),
                "interventions": c.get('interventions', []),
                "file": c.get('_file', '?'),
            }
            for s, c in top
        ]
    }
