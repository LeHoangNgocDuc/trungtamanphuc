const step=(title,teacher,warning,action,instrument='none',duration=1250,afterTool=null,check='')=>({
 title,teacher,warning,action,instrument,duration,afterTool,check
});

const SOURCE_B40='SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 40: Biểu đồ cột';
const SOURCE_B41='SGK Toán 6 – Kết nối tri thức với cuộc sống – Tập 2 – Bài 41: Biểu đồ cột kép';
const NOTE_V4='Kịch bản chia nhỏ từng thao tác vẽ biểu đồ bằng thước là đề xuất sư phạm bổ trợ, không phải phần trích nguyên văn SGK.';

export function createH632(){
 // Biểu đồ cột: Môn thể thao yêu thích lớp 6A (Bóng đá 16, Cầu lông 12, Bơi lội 10, Cờ vua 8)
 const origin=[205,445],xLen=575,yLen=300,scaleY=14; // 20 HS -> 280 px
 const data=[
  {label:'Bóng đá',value:16,x:275,fill:'#1fa389',stroke:'#0e6d5a'},
  {label:'Cầu lông',value:12,x:405,fill:'#2c8bb8',stroke:'#165a7b'},
  {label:'Bơi lội',value:10,x:535,fill:'#37a278',stroke:'#176a4b'},
  {label:'Cờ vua',value:8,x:665,fill:'#4e7ea8',stroke:'#254a6c'}
 ];
 const barW=62;
 const yTicks=[0,4,8,12,16,20].map(v=>({value:v,y:origin[1]-v*scaleY}));
 const categories=data.map(d=>({label:d.label,x:d.x+barW/2}));
 const ok=data.every(d=>d.value>0)&&yTicks.length===6;
 const checkItems=['Trục dọc chia vạch đều (0, 4, 8, 12, 16, 20), ghi rõ đơn vị "Số học sinh".','Bốn cột có chiều rộng bằng nhau và khoảng cách giữa các cột đều nhau.','Chiều cao mỗi cột khớp đúng số liệu (16, 12, 10, 8) và có số ghi trên đầu cột.'];
 return {
  id:'H6-32',grade:6,chapter:'Chương IX · Dữ liệu và xác suất thực nghiệm',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ biểu đồ cột từ bảng số liệu',
  sidebarTitle:'Vẽ biểu đồ cột từ bảng số liệu',
  subtitle:'Đề bài mẫu: Vẽ biểu đồ cột biểu diễn môn thể thao yêu thích của lớp 6A (16; 12; 10; 8 học sinh)',
  problem:'Từ bảng số liệu lớp 6A (Bóng đá: 16, Cầu lông: 12, Bơi lội: 10, Cờ vua: 8 học sinh), hãy vẽ biểu đồ cột hoàn chỉnh.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B40,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{origin,xLen,yLen,scaleY,barW,data},
  proof:{totalStudents:46,maxVal:16,uniformWidth:true,verified:ok},
  measure:{bars:4,values:[16,12,10,8],scaleY},
  steps:[
   step('Chấm gốc trục tọa độ O','Em chọn một giao điểm lưới góc dưới bên trái làm gốc số 0 của biểu đồ.','Chừa đủ lề trái để ghi số chia vạch và lề dưới để ghi tên các môn thể thao.',{type:'point',p:origin,name:'0',dx:-20,dy:28,aux:true,smoothTouch:true},'pencil',850),
   step('Kẻ hai trục vuông góc và chia vạch đều','Em dùng thước vẽ trục đứng (Số học sinh) chia vạch đều 4 đơn vị và trục ngang (Môn thể thao).','Khoảng cách giữa các vạch 0–4–8–12–16–20 phải tuyệt đối bằng nhau.',{type:'chartAxes',origin,xLen,yLen,yLabel:'Số học sinh',xLabel:'Môn thể thao',yTicks,categories,title:'Môn thể thao yêu thích của lớp 6A',focusPoints:[]},'ruler',1700),
   step('Gióng độ cao 16 cho cột Bóng đá','Từ vạch số 16 trên trục đứng, em gióng ngang bằng thước sang vị trí cột Bóng đá.','Không ước lượng chiều cao cột bằng mắt thường.',{type:'line',a:[origin[0],origin[1]-16*scaleY],b:[data[0].x+barW,origin[1]-16*scaleY],aux:true,rulerSpan:[origin,[origin[0]+xLen,origin[1]]]},'ruler',1100),
   step('Vẽ cột 1 – Bóng đá (16 học sinh)','Em dùng thước vẽ hình chữ nhật cột Bóng đá cao đúng mức 16 và ghi số 16 trên đầu cột.','Chân cột phải nằm sát trên trục ngang.',{type:'chartBar',x:data[0].x,yBase:origin[1],width:barW,height:16*scaleY,fill:data[0].fill,stroke:data[0].stroke,valueLabel:'16',yAxisX:origin[0],focusPoints:[]},'ruler',1350),
   step('Gióng độ cao 12 cho cột Cầu lông','Từ vạch số 12 trên trục đứng, em gióng ngang sang vị trí cột thứ hai (cách đều cột 1).','Giữ bề rộng cột thứ hai bằng đúng bề rộng cột thứ nhất.',{type:'line',a:[origin[0],origin[1]-12*scaleY],b:[data[1].x+barW,origin[1]-12*scaleY],aux:true},'ruler',1050),
   step('Vẽ cột 2 – Cầu lông (12 học sinh)','Em vẽ cột Cầu lông cao đúng mức 12 và ghi số 12 trên đầu cột.','Không vẽ cột rộng hơn hoặc hẹp hơn cột Bóng đá.',{type:'chartBar',x:data[1].x,yBase:origin[1],width:barW,height:12*scaleY,fill:data[1].fill,stroke:data[1].stroke,valueLabel:'12',yAxisX:origin[0],focusPoints:[]},'ruler',1300),
   step('Gióng độ cao 10 cho cột Bơi lội','Mức 10 nằm chính giữa vạch 8 và vạch 12 trên trục đứng; em gióng ngang sang cột Bơi lội.','Chú ý xác định chính xác trung điểm giữa vạch 8 và 12.',{type:'line',a:[origin[0],origin[1]-10*scaleY],b:[data[2].x+barW,origin[1]-10*scaleY],aux:true},'ruler',1050),
   step('Vẽ cột 3 – Bơi lội (10 học sinh)','Em vẽ cột Bơi lội cao đúng mức 10 và ghi số 10 trên đầu cột.','Khoảng trống giữa các cột phải đều nhau.',{type:'chartBar',x:data[2].x,yBase:origin[1],width:barW,height:10*scaleY,fill:data[2].fill,stroke:data[2].stroke,valueLabel:'10',yAxisX:origin[0],focusPoints:[]},'ruler',1300),
   step('Vẽ cột 4 – Cờ vua (8 học sinh)','Em gióng từ vạch số 8 và vẽ cột Cờ vua cao đúng mức 8, ghi số 8 trên đầu cột.','Kiểm tra đủ tên biểu đồ, tên hai trục và số liệu trên cả 4 cột.',{type:'chartBar',x:data[3].x,yBase:origin[1],width:barW,height:8*scaleY,fill:data[3].fill,stroke:data[3].stroke,valueLabel:'8',yAxisX:origin[0],focusPoints:[]},'ruler',1350),
   step('Hoàn thành','Em đã vẽ xong biểu đồ cột chuẩn xác từ bảng số liệu lớp 6A.','Kiểm tra lại: tên biểu đồ, chia vạch đều, bề rộng các cột bằng nhau và số liệu khớp bảng.',{type:'finishSummary',vertex:origin,items:['Trục chia đều: 0 → 20','4 cột đều nhau (16, 12, 10, 8)','Đủ tên biểu đồ & trục','Biểu đồ cột biểu diễn bảng số liệu lớp 6A']},'none',1250)
  ]
 };
}

export function createH633(){
 // Biểu đồ cột kép: Số huy chương của lớp 6A và 6B ở 3 môn (Điền kinh: 8 & 6; Bơi lội: 5 & 9; Cờ vua: 7 & 6)
 const origin=[205,445],xLen=575,yLen=290,scaleY=26; // 10 HC -> 260 px
 const groups=[
  {label:'Điền kinh',x:285,v1:8,v2:6},
  {label:'Bơi lội',x:455,v1:5,v2:9},
  {label:'Cờ vua',x:625,v1:7,v2:6}
 ];
 const barW=48;
 const fill1='#1fa389',stroke1='#0e6d5a',fill2='#e89c31',stroke2='#9c5b0b';
 const yTicks=[0,2,4,6,8,10].map(v=>({value:v,y:origin[1]-v*scaleY}));
 const categories=groups.map(g=>({label:g.label,x:g.x+barW}));
 const legend=[{label:'Lớp 6A',fill:fill1,stroke:stroke1},{label:'Lớp 6B',fill:fill2,stroke:stroke2}];
 const checkItems=['Hai cột trong cùng một môn (6A và 6B) vẽ sát nhau, dùng hai màu rõ ràng kèm chú giải.','Các cặp cột giữa 3 môn cách đều nhau và mọi cột đều có cùng chiều rộng.','Chiều cao 6 cột khớp đúng số liệu (8–6; 5–9; 7–6).'];
 return {
  id:'H6-33',grade:6,chapter:'Chương IX · Dữ liệu và xác suất thực nghiệm',template:'v4',status:'testing',reviewStatus:'Chờ nghiệm thu',
  title:'Vẽ biểu đồ cột kép từ hai dãy số liệu',
  sidebarTitle:'Vẽ biểu đồ cột kép từ hai dãy số liệu',
  subtitle:'Đề bài mẫu: So sánh số huy chương của lớp 6A và lớp 6B ở 3 môn (Điền kinh, Bơi lội, Cờ vua)',
  problem:'Vẽ biểu đồ cột kép biểu diễn số huy chương của lớp 6A (8; 5; 7) và lớp 6B (6; 9; 6) ở 3 môn Điền kinh, Bơi lội và Cờ vua.',
  tools:['Thước thẳng','Bút chì'],source:SOURCE_B41,sourceNote:NOTE_V4,
  check:checkItems.join(' '),checkItems,
  geometry:{origin,xLen,yLen,scaleY,barW,groups},
  proof:{series1:[8,5,7],series2:[6,9,6],pairedAdjacent:true,verified:true},
  measure:{groups:3,bars:6,scaleY},
  steps:[
   step('Chấm gốc trục tọa độ O','Em chọn điểm gốc 0 ở góc dưới bên trái lưới ô vuông.','Chừa thêm khoảng trống góc trên bên phải cho bảng chú giải màu.',{type:'point',p:origin,name:'0',dx:-20,dy:28,aux:true,smoothTouch:true},'pencil',850),
   step('Vẽ hệ trục, chia vạch và bảng chú giải','Em kẻ trục đứng (Số huy chương: 0, 2, 4, 6, 8, 10), trục ngang (3 môn) và khung chú giải màu cho Lớp 6A, Lớp 6B.','Biểu đồ cột kép bắt buộc phải có bảng chú giải để phân biệt hai dãy số liệu.',{type:'chartAxes',origin,xLen,yLen,yLabel:'Số huy chương',xLabel:'Môn thi đấu',yTicks,categories,title:'Số huy chương của lớp 6A và lớp 6B',legend,focusPoints:[]},'ruler',1750),
   step('Vẽ cột Lớp 6A – Điền kinh (8)','Tại nhóm Điền kinh, em gióng từ vạch 8 và vẽ cột thứ nhất màu xanh cho Lớp 6A.','Đặt cột 6A ở nửa bên trái của nhóm Điền kinh.',{type:'chartBar',x:groups[0].x,yBase:origin[1],width:barW,height:8*scaleY,fill:fill1,stroke:stroke1,valueLabel:'8',yAxisX:origin[0],focusPoints:[]},'ruler',1250),
   step('Vẽ cột Lớp 6B – Điền kinh (6)','Vẽ sát ngay bên phải cột 6A là cột màu cam của Lớp 6B cao đúng mức 6.','Hai cột cùng một môn phải đứng sát nhau, không tách rời.',{type:'chartBar',x:groups[0].x+barW,yBase:origin[1],width:barW,height:6*scaleY,fill:fill2,stroke:stroke2,valueLabel:'6',yAxisX:origin[0],focusPoints:[]},'ruler',1250),
   step('Vẽ cột Lớp 6A – Bơi lội (5)','Chuyển sang nhóm Bơi lội, gióng mức 5 (giữa vạch 4 và 6) vẽ cột xanh cho Lớp 6A.','Khoảng cách từ nhóm 1 sang nhóm 2 phải rõ ràng.',{type:'chartBar',x:groups[1].x,yBase:origin[1],width:barW,height:5*scaleY,fill:fill1,stroke:stroke1,valueLabel:'5',yAxisX:origin[0],focusPoints:[]},'ruler',1250),
   step('Vẽ cột Lớp 6B – Bơi lội (9)','Vẽ sát bên phải cột 6A là cột cam của Lớp 6B cao mức 9 (giữa vạch 8 và 10).','Giữ đúng thứ tự: Lớp 6A bên trái, Lớp 6B bên phải ở mọi nhóm.',{type:'chartBar',x:groups[1].x+barW,yBase:origin[1],width:barW,height:9*scaleY,fill:fill2,stroke:stroke2,valueLabel:'9',yAxisX:origin[0],focusPoints:[]},'ruler',1250),
   step('Vẽ cột Lớp 6A – Cờ vua (7)','Tại nhóm Cờ vua, gióng mức 7 (giữa vạch 6 và 8) vẽ cột xanh cho Lớp 6A.','Bề rộng cột phải bằng tất cả các cột trước.',{type:'chartBar',x:groups[2].x,yBase:origin[1],width:barW,height:7*scaleY,fill:fill1,stroke:stroke1,valueLabel:'7',yAxisX:origin[0],focusPoints:[]},'ruler',1250),
   step('Vẽ cột Lớp 6B – Cờ vua (6)','Vẽ sát bên phải cột 6A là cột cam của Lớp 6B cao đúng mức 6.','Nhìn vào cặp cột dễ dàng so sánh trực tiếp 6A và 6B ở từng môn.',{type:'chartBar',x:groups[2].x+barW,yBase:origin[1],width:barW,height:6*scaleY,fill:fill2,stroke:stroke2,valueLabel:'6',yAxisX:origin[0],focusPoints:[]},'ruler',1250),
   step('Đối chiếu số liệu và chú giải','Kiểm tra lại cả 3 cặp cột: Điền kinh (8–6), Bơi lội (5–9), Cờ vua (7–6) và bảng chú giải 6A/6B.','Không được đảo màu giữa hai lớp ở các nhóm khác nhau.',{type:'highlight',p:[origin[0]+xLen-120,origin[1]-yLen+20],label:'Kiểm tra bảng chú giải',focusPoints:[]},'none',1100),
   step('Hoàn thành','Em đã vẽ xong biểu đồ cột kép so sánh số huy chương của lớp 6A và lớp 6B.','Biểu đồ cột kép giúp so sánh nhanh hai dãy số liệu theo từng hạng mục.',{type:'finishSummary',vertex:origin,items:['Điền kinh: 8 vs 6','Bơi lội: 5 vs 9','Cờ vua: 7 vs 6','Biểu đồ cột kép lớp 6A và lớp 6B']},'none',1250)
  ]
 };
}

export const groupDLessons=[createH632,createH633];
