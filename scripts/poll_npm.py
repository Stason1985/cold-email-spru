import json, time, urllib.request
for i in range(40):
    try:
        with urllib.request.urlopen("https://registry.npmjs.org/cold-email-spru", timeout=20) as r:
            d = json.load(r)
        versions = list(d.get("versions", {}).keys())
        print(i, versions, d.get("dist-tags"), flush=True)
        if "0.1.0" in versions:
            break
    except Exception as e:
        print(i, "err", e, flush=True)
    time.sleep(45)
