# Skyee — Vercel, getskyee.com (Hostinger), AdSense: ഘട്ടം ഘട്ടമായ ഗൈഡ് (മലയാളം)

> **ആദ്യം ഒരു പ്രധാന കാര്യം:** Vercel-ന്റെ Terms of Service പറയുന്നു: *"You shall only use the Services under a Hobby plan for your personal or non-commercial use."* (https://vercel.com/terms, ഭാഗം 4).
> AdSense ആഡുകൾ ഉള്ള സൈറ്റ് വാണിജ്യ ഉപയോഗമായി കണക്കാക്കാം. അതിനാൽ:
> - **പരീക്ഷണത്തിനും ആഡ് ഇല്ലാതെയും** → Vercel സൗജന്യ (Hobby) പ്ലാൻ മതി.
> - **AdSense ഓൺ ചെയ്യുമ്പോൾ** → Vercel **Pro** ($20 / മാസം / developer seat; ഏറ്റവും പുതിയ വില Vercel-ൽ നോക്കുക) **അല്ലെങ്കിൽ** സൗജന്യമായ **Cloudflare Pages** (DEPLOY-GUIDE.md-ൽ ഉണ്ട്) ഉപയോഗിക്കുക.

## ഭാഗം 1 — പ്രൊജക്റ്റ് തയ്യാറാക്കൽ (കമ്പ്യൂട്ടറിൽ)
1. `skyee.zip` unzip ചെയ്യുക. Node.js 20.19+ ഇൻസ്റ്റാൾ ചെയ്തിരിക്കണം.
2. ഫോൾഡറിൽ ടെർമിനൽ തുറന്ന്: `npm install` → `npm run dev` (ബ്രൗസറിൽ നോക്കുക) → `npm run build` (പിശകില്ലെന്ന് ഉറപ്പാക്കുക).
3. `.env` ഫയൽ തുറന്ന് `VITE_WEBSITE=https://getskyee.com`, `VITE_EMAIL=നിങ്ങളുടെ ഇമെയിൽ` എന്നിവ നൽകുക. (AdSense കോഡുകൾ പിന്നീട്.)
4. **API secret (`SKYEE_API_SECRET`) ഒരിക്കലും GitHub-ൽ ഇടരുത്.** `.env.local` git-ignore ചെയ്തിട്ടുണ്ട്.

## ഭാഗം 2 — GitHub-ൽ അപ്‌ലോഡ്
1. github.com-ൽ സൗജന്യ അക്കൗണ്ട് → **New repository** → പേര് `skyee` → Create.
2. ടെർമിനലിൽ:
```bash
git init
git add .
git commit -m "Skyee first release"
git branch -M main
git remote add origin https://github.com/നിങ്ങളുടെ-പേര്/skyee.git
git push -u origin main
```

## ഭാഗം 3 — Vercel-ൽ ഡിപ്ലോയ്
1. vercel.com → **Sign Up → Continue with GitHub** (Hobby പ്ലാൻ).
2. **Add New → Project** → `skyee` repo → **Import**.
3. സെറ്റിംഗ്സ്:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `build`
   - Install Command: `npm install`
4. **Environment Variables** തുറന്ന് `.env`-ലെ `VITE_...` വേരിയബിളുകൾ ചേർക്കുക (`VITE_WEBSITE`, `VITE_EMAIL`...). `SKYEE_API_SECRET` ആവശ്യമില്ലെങ്കിൽ ചേർക്കരുത്.
5. **Deploy** അമർത്തുക. 1–3 മിനിറ്റിൽ `https://skyee-xxxx.vercel.app` ലഭിക്കും. തുറന്ന് എല്ലാ പേജും നോക്കുക.
6. ഇനി GitHub-ൽ `git push` ചെയ്യുമ്പോഴെല്ലാം സൈറ്റ് സ്വയം അപ്ഡേറ്റ് ആകും.

## ഭാഗം 4 — Hostinger-ൽ getskyee.com വാങ്ങൽ
1. hostinger.com → അക്കൗണ്ട് ഉണ്ടാക്കി ലോഗിൻ → **Domains → Domain checker**.
2. `getskyee.com` തിരയുക. **ലഭ്യമാണോ എന്നും വിലയും ആ പേജിൽ കാണാം** (ഞാൻ പരിശോധിച്ചിട്ടില്ല; ആദ്യ വർഷ ഓഫറും പുതുക്കൽ വിലയും വ്യത്യസ്തമാകാം, പുതുക്കൽ വില നോക്കുക).
   ലഭ്യമല്ലെങ്കിൽ: `useskyee.com`, `skyee.dev`, `skyee.app`, `skyee.in`.
3. Cart-ൽ ചേർക്കുക. **ഹോസ്റ്റിംഗ്, ഇമെയിൽ പോലുള്ള അധിക ഇനങ്ങൾ വേണ്ട** (Vercel-ൽ ഹോസ്റ്റ് ചെയ്യുന്നതിനാൽ). WHOIS privacy ഉണ്ടെങ്കിൽ ഓണാക്കുക.
4. പണമടയ്ക്കുക. ഇമെയിലിൽ വരുന്ന **ഡൊമെയ്ൻ ഉടമ സ്ഥിരീകരണ ലിങ്ക്** (ICANN) ഉടൻ ക്ലിക്ക് ചെയ്യുക, അല്ലെങ്കിൽ ഡൊമെയ്ൻ സസ്പെൻഡ് ആകാം.

## ഭാഗം 5 — ഡൊമെയ്ൻ Vercel-മായി ബന്ധിപ്പിക്കൽ
1. Vercel → പ്രൊജക്റ്റ് → **Settings → Domains → Add** → `getskyee.com` (കൂടെ `www.getskyee.com`) ചേർക്കുക.
2. Vercel കാണിക്കുന്ന DNS റെക്കോർഡുകൾ ശ്രദ്ധിക്കുക. **ഇവിടെ കാണിക്കുന്ന മൂല്യങ്ങൾ തന്നെ ഉപയോഗിക്കണം** (IP മാറാം).
3. Hostinger → **Domains → getskyee.com → Manage → DNS / Nameservers → DNS records**.
4. നിലവിലുള്ള പാർക്കിംഗ് `A` (`@`), `AAAA` (`@`), `CNAME` (`www`) റെക്കോർഡുകൾ **ഡിലീറ്റ്** ചെയ്യുക.
5. പുതിയവ ചേർക്കുക:
   | Type | Name | Value |
   |---|---|---|
   | A | `@` | Vercel കാണിച്ച IP |
   | CNAME | `www` | Vercel കാണിച്ച മൂല്യം (ഉദാ. `cname.vercel-dns.com`) |
6. Vercel-ൽ **Refresh / Verify** അമർത്തുക. പച്ച ✔ വരുന്നത് വരെ കാത്തിരിക്കുക (മിനിറ്റുകൾ മുതൽ ചില മണിക്കൂറുകൾ വരെ). HTTPS സ്വയം ആകും.
7. പ്രശ്നമുണ്ടെങ്കിൽ: Hostinger-ൽ nameservers `ns1.vercel-dns.com`, `ns2.vercel-dns.com` ആക്കുക (അപ്പോൾ DNS മുഴുവൻ Vercel-ൽ നിന്ന് നിയന്ത്രിക്കും).
8. `www` → `getskyee.com` റീഡയറക്ട് Vercel Domains പേജിൽ സെറ്റ് ചെയ്യുക.
9. Vercel-ൽ `VITE_WEBSITE=https://getskyee.com` എന്ന് ഉറപ്പാക്കി **Redeploy** ചെയ്യുക (sitemap, ads.txt ശരിയായ ഡൊമെയ്‌നിൽ വരാൻ).

## ഭാഗം 6 — Google AdSense
**മുൻകൂട്ടി:** സൈറ്റ് സ്വന്തം ഡൊമെയ്നിൽ ലൈവ് ആയിരിക്കണം. Skyee-ൽ About, Contact, **Privacy policy (`/privacy.html`)** പേജുകൾ ഉണ്ട് (AdSense-ന് ഇവ വേണം). പേജുകളിൽ സ്വന്തമായ, ഉപയോഗപ്രദമായ ഉള്ളടക്കം വേണം.
1. adsense.google.com → Google അക്കൗണ്ട് കൊണ്ട് സൈൻ ഇൻ → സൈറ്റ് `getskyee.com` ചേർക്കുക (**Sites → New site**).
2. ഉടമസ്ഥത സ്ഥിരീകരിക്കാൻ ഒരു രീതി തിരഞ്ഞെടുക്കുക:
   - **ads.txt** (എളുപ്പം): `.env`-ൽ `VITE_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX` നൽകി `npm run build` ചെയ്യുമ്പോൾ ads.txt സ്വയം ഉണ്ടാകും → `git push`. ഇത് `getskyee.com/ads.txt`-ൽ കാണണം.
   - അല്ലെങ്കിൽ AdSense code snippet / meta tag `<head>`-ൽ.
3. **Verify** → **Request review**.
4. അവലോകനം സാധാരണ കുറച്ച് ദിവസം; ചിലപ്പോൾ 2–4 ആഴ്ച വരെ. അതുവരെ സൈറ്റ് മാറ്റരുത്, ഉള്ളടക്കം ചേർത്തുകൊണ്ടിരിക്കുക.
5. "Ready" ആയ ശേഷം: AdSense-ൽ **Ads → By ad unit → Display ad** ഉണ്ടാക്കി slot ID എടുക്കുക. `.env`/Vercel-ൽ `VITE_ADSENSE_CLIENT`, `VITE_ADSENSE_SLOT` നൽകി **Redeploy**. എല്ലാ പേജിന്റെയും താഴെ ആഡ് വരും.
6. AdSense-ൽ പേയ്‌മെന്റ് വിലാസം, ബാങ്ക്, ടാക്സ് വിവരങ്ങൾ നൽകുക (വരുമാനം നിങ്ങളുടെ അക്കൗണ്ടിലേക്ക് മാത്രം).
7. **ഓർക്കുക:** നിങ്ങളുടെ ആഡിൽ നിങ്ങൾ തന്നെ ക്ലിക്ക് ചെയ്യരുത്; ഉപയോക്താക്കളോട് ആഡ് കാണാനോ ക്ലിക്ക് ചെയ്യാനോ ആവശ്യപ്പെടരുത്. രണ്ടും നയലംഘനമാണ്, അക്കൗണ്ട് നിരോധിക്കപ്പെടാം.
8. ആഡ് തുടങ്ങിയാൽ വാണിജ്യ ഉപയോഗമായതിനാൽ **Vercel Pro-യിലേക്ക് മാറുക** (Vercel → Settings → Billing → Upgrade) അല്ലെങ്കിൽ Cloudflare Pages-ലേക്ക് മാറ്റുക.

## ചെക്ക്‌ലിസ്റ്റ്
- [ ] `npm run build` പിശകില്ലാതെ ഓടി
- [ ] GitHub-ൽ push ചെയ്തു (secret ഇല്ല)
- [ ] Vercel ഡിപ്ലോയ് ✔
- [ ] getskyee.com വാങ്ങി, ഇമെയിൽ സ്ഥിരീകരിച്ചു
- [ ] DNS A + CNAME, Vercel-ൽ പച്ച ✔
- [ ] `https://getskyee.com/ads.txt`, `/privacy.html`, `/sitemap.xml` തുറക്കുന്നു
- [ ] AdSense റിവ്യൂ അപേക്ഷിച്ചു
- [ ] ആഡ് ഓൺ ആക്കിയപ്പോൾ Vercel Pro / Cloudflare Pages

## ഉറവിടങ്ങൾ
- Vercel Terms: https://vercel.com/terms · Hobby പ്ലാൻ: https://vercel.com/docs/plans/hobby
- AdSense സൈറ്റ് ചേർക്കൽ: https://support.google.com/adsense/answer/9130038
- Hostinger → Vercel ഉദാഹരണം: https://dev.to/krishna_patil_06/how-to-connect-hostinger-domain-name-or-custom-domain-to-vercel-deployment-4ncb
