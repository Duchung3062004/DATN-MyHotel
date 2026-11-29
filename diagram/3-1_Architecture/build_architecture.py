"""Build editable draw.io XML and matching SVG from one geometry definition."""
from pathlib import Path
from xml.etree import ElementTree as ET
from html import escape
import hashlib, json, shutil

ROOT = Path(__file__).resolve().parent
TASK = Path('C:/Users/PC BUG/.codex/visualizations/2026/10/06/01a1114b-74e5-7d22-b604-bb3cbedcccd4/docx-work/architecture31')
TASK.mkdir(parents=True, exist_ok=True)
OUT = ROOT / 'Hinh'
OUT.mkdir(exist_ok=True)
XML = ROOT / '06-kien-truc-he-thong.xml'
if XML.exists() and not (TASK / 'before.xml').exists():
    shutil.copy2(XML, TASK / 'before.xml')
docs = list((ROOT.parent.parent / 'docs').glob('*.docx')) if not (TASK / 'docx-baseline.json').exists() else []
before = {str(p): hashlib.sha256(p.read_bytes()).hexdigest() for p in docs}
if docs:
    (TASK / 'docx-baseline.json').write_text(json.dumps(before, indent=2), encoding='utf-8')

mx = ET.Element('mxfile', host='app.diagrams.net', agent='MyHotel', version='24.7.17', type='device')
dia = ET.SubElement(mx, 'diagram', id='architecture31', name='Hình 3.1 - Kiến trúc hệ thống')
model = ET.SubElement(dia, 'mxGraphModel', dx='920', dy='1010', grid='1', gridSize='10', guides='1', tooltips='1', connect='1', arrows='1', fold='1', page='1', pageScale='1', pageWidth='920', pageHeight='1010', math='0', shadow='0')
root = ET.SubElement(model, 'root')
ET.SubElement(root, 'mxCell', id='0')
ET.SubElement(root, 'mxCell', id='1', parent='0')
svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="920" height="1010" viewBox="0 0 920 1010">', '''<defs>
<filter id="shadow" x="-15%" y="-15%" width="135%" height="140%"><feDropShadow dx="3" dy="4" stdDeviation="1.3" flood-opacity=".22"/></filter>
<marker id="arrow" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto-start-reverse"><path d="M1 1L9 4L1 7" fill="none" stroke="#505050" stroke-width="1.1"/></marker>
</defs><rect width="920" height="1010" fill="white"/>''']
base = 'whiteSpace=wrap;html=1;fontFamily=Arial;fontSize=17;strokeColor=#626262;strokeWidth=1;'

def cell(id, text, x, y, w, h, style):
    e = ET.SubElement(root, 'mxCell', id=id, value=text, style=base+style, vertex='1', parent='1')
    ET.SubElement(e, 'mxGeometry', x=str(x), y=str(y), width=str(w), height=str(h), attrib={'as':'geometry'})

def txt(x, y, lines, size=17, bold=False, italic=False, anchor='middle'):
    svg.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="Arial" font-size="{size}" fill="#111"'+(' font-weight="bold"' if bold else '')+(' font-style="italic"' if italic else '')+'>')
    for i, line in enumerate(lines):
        svg.append(f'<tspan x="{x}" dy="{0 if i==0 else size*1.22}">{escape(line)}</tspan>')
    svg.append('</text>')

def label(id, lines, x, y, w, h, size=17):
    cell(id, '<br>'.join(map(escape, lines)), x, y, w, h, f'text;strokeColor=none;fillColor=none;fontSize={size};align=center;verticalAlign=middle;')
    txt(x+w/2, y+h/2-(len(lines)-1)*size*.61+size*.34, lines, size)

def panel(id, x,y,w,h,color,stereotype,title,subtitle):
    cell(id, '',x,y,w,h,f'rounded=0;fillColor={color};shadow=1;')
    svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{color}" stroke="#626262" filter="url(#shadow)"/>')
    cell(id+'title', f'<i>«{stereotype}»</i><br><b>{title}</b><br>{subtitle}', x+10,y+12,w-20,70,'text;strokeColor=none;fillColor=none;align=center;verticalAlign=middle;')
    txt(x+w/2,y+30,['«'+stereotype+'»'],16,italic=True)
    txt(x+w/2,y+52,[title],19,bold=True)
    txt(x+w/2,y+74,[subtitle],16)

def component(id, lines, x,y,w,h):
    cell(id,'<br>'.join(map(escape,lines)),x,y,w,h,'rounded=0;fillColor=#f3f3f3;shadow=1;align=center;verticalAlign=middle;spacing=5;')
    svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#f3f3f3" stroke="#7c7c7c" filter="url(#shadow)"/>')
    txt(x+w/2,y+h/2-(len(lines)-1)*10.4+5.8,lines,17)

def edge(id, points, dashed=False, both=False):
    e=ET.SubElement(root,'mxCell',id=id,style='html=1;rounded=0;endArrow=open;endFill=0;strokeColor=#505050;strokeWidth=1.2;'+('dashed=1;' if dashed else '')+('startArrow=open;startFill=0;' if both else ''), edge='1',parent='1')
    g=ET.SubElement(e,'mxGeometry',relative='1',attrib={'as':'geometry'})
    ET.SubElement(g,'mxPoint',x=str(points[0][0]),y=str(points[0][1]),attrib={'as':'sourcePoint'})
    ET.SubElement(g,'mxPoint',x=str(points[-1][0]),y=str(points[-1][1]),attrib={'as':'targetPoint'})
    if len(points)>2:
        a=ET.SubElement(g,'Array',attrib={'as':'points'})
        for x,y in points[1:-1]: ET.SubElement(a,'mxPoint',x=str(x),y=str(y))
    svg.append('<polyline points="'+' '.join(f'{x},{y}' for x,y in points)+'" fill="none" stroke="#505050" stroke-width="1.2" marker-end="url(#arrow)"'+(' stroke-dasharray="6 5"' if dashed else '')+(' marker-start="url(#arrow)"' if both else '')+'/>')

# Same actor, pastel deployment blocks, component rectangles and cylinder as reference.
cell('actor','',214,20,38,70,'shape=umlActor;fillColor=#eeeeee;shadow=1;')
svg.append('<g stroke="#777" fill="#eee" filter="url(#shadow)"><ellipse cx="233" cy="30" rx="10" ry="10"/><path d="M233 40V67M215 49H251M233 67L218 87M233 67L248 87" fill="none"/></g>')
label('actor-name',['Người dùng','(Trình duyệt)'],148,92,170,43,17)
panel('frontend',55,175,355,180,'#d2ffff','frontend','Frontend Client','Ứng dụng web trên trình duyệt')
component('react',['React UI','Vite + Tailwind CSS + Ant Design'],75,270,315,60)
panel('backend',95,455,440,475,'#fff2cc','backend','Backend Server','Node.js + Express.js')
component('rest',['RESTful API','Routes / Controllers'],120,555,170,65)
component('service',['Services nghiệp vụ','Phòng / Booking / AI'],325,555,185,65)
component('auth',['Authentication','JWT / Bcrypt'],120,755,170,70)
component('orm',['Sequelize ORM','Models / Transactions'],325,825,185,65)
panel('external',640,415,235,295,'#f2edf9','external','Dịch vụ tích hợp','Thanh toán và trợ lý AI')
component('vnpay',['VNPay Sandbox'],660,520,195,55)
component('gemini',['Google Gemini API'],660,635,195,55)

# Cylinder and folded note are independent editable UML-style objects.
cell('mysql','',630,800,245,175,'shape=cylinder;boundedLbl=1;size=18;fillColor=#ffffff;shadow=1;')
svg.append('<path d="M630 818C630 792 875 792 875 818V957C875 983 630 983 630 957Z" fill="white" stroke="#626262" filter="url(#shadow)"/><ellipse cx="752.5" cy="818" rx="122.5" ry="18" fill="white" stroke="#626262"/>')
label('db-stereotype',['«database»'],648,840,210,22,16)
cell('db-title','<b>MySQL Database</b>',648,865,210,25,'text;strokeColor=none;fillColor=none;fontStyle=1;')
txt(753,884,['MySQL Database'],18,bold=True)
cell('db-note','users, rooms, bookings,<br>payments, reviews, ...',648,915,210,43,'shape=note;size=13;fillColor=#ffffd5;fontSize=14;shadow=1;align=left;spacingLeft=7;')
svg.append('<path d="M648 915H845L858 928V958H648Z" fill="#ffffd5" stroke="#888" filter="url(#shadow)"/><path d="M845 915V928H858" fill="none" stroke="#888"/>')
txt(656,933,['users, rooms, bookings,','payments, reviews, ...'],14,anchor='start')

edge('access',[(233,136),(233,175)])
label('access-label',['Truy cập ứng dụng'],255,140,185,26,16)
edge('http',[(205,355),(205,555)])
label('http-label',['HTTP(S)','REST API / JSON','Bearer JWT'],235,382,180,63,17)
edge('api-service',[(290,586),(325,586)])
edge('verify',[(150,620),(150,755)])
label('verify-label',['Xác thực token','và phân quyền'],164,672,143,46,15)
edge('orm-call',[(417,620),(417,825)])
label('orm-label',['Đọc / ghi','qua Model'],309,732,102,44,15)
edge('db-query',[(510,858),(630,858)])
label('db-query-label',['SQL','(mysql2)'],535,802,90,47,15)
edge('pay-integration',[(535,551),(640,551)],both=True)
label('pay-label',['URL ký số','Return / IPN'],538,489,99,47,13)
edge('ai-integration',[(535,661),(640,661)],both=True)
label('ai-label',['HTTPS','Function','calling'],538,591,99,62,14)
# Browser follows the payment URL; Return/IPN are handled by backend routes.
edge('pay-redirect',[(410,300),(903,300),(903,548),(875,548)],dashed=True)
label('pay-redirect-label',['Chuyển hướng đến trang thanh toán VNPay'],440,263,430,30,16)

ET.indent(mx,space='  ')
data=ET.tostring(mx,encoding='utf-8',xml_declaration=True)
XML.write_bytes(data)
(ROOT/'MyHotel-3-1-Architecture.drawio').write_bytes(data)
svg.append('</svg>')
(OUT/'Hinh-3-1-kien-truc-he-thong.svg').write_text('\n'.join(svg),encoding='utf-8')
after = {str(p): hashlib.sha256(p.read_bytes()).hexdigest() for p in docs}
assert before == after, 'DOCX unexpectedly changed'
print(json.dumps({'xml':str(XML),'cells':len(root),'docx_unchanged':True},ensure_ascii=False))
