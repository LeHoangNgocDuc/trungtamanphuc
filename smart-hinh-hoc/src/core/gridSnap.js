/**
 * gridSnap – bắt điểm TỰ DO vào giao điểm ô vở (V4.1).
 *
 * Quy ước: nền ô vở của bảng SVG có đường nhỏ mỗi 10 đơn vị, đường đậm mỗi 50 đơn vị (= 1 cm quy ước),
 * gốc lưới tại (0, 0) của hệ tọa độ SVG 960 × 650. Hình học, lưới và dụng cụ dùng CHUNG một hệ tọa độ.
 *
 *   x' = x0 + round((x − x0)/g) × g ,  y' = y0 + round((y − y0)/g) × g
 *
 * QUY TẮC TOÁN HỌC (bắt buộc):
 *  - Chỉ điểm TỰ DO (dữ kiện, tâm chọn tự do, đầu mút cho trước) mới được bắt vào lưới.
 *  - Điểm PHỤ THUỘC (trung điểm, giao điểm cung, chân đường cao, trọng tâm, tâm ngoại/nội tiếp,
 *    điểm trên đồ thị, điểm chiếu hình không gian…) KHÔNG BAO GIỜ bị làm tròn lên mắt lưới.
 */
export const GRID_MINOR=10;
export const GRID_MAJOR=50;
export const GRID_ORIGIN=[0,0];
export const GRID_LEVELS=[10,25,50];

const check=g=>{if(!Number.isFinite(g)||g<=0)throw new Error('Khoảng cách lưới phải là số dương.');};

export function snapValue(v,x0=0,g=GRID_MINOR){check(g);return x0+Math.round((v-x0)/g)*g;}

export function snapToGrid(p,{g=GRID_MINOR,origin=GRID_ORIGIN}={}){
 check(g);
 if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))throw new Error('Tọa độ điểm không hợp lệ.');
 return [snapValue(p[0],origin[0],g),snapValue(p[1],origin[1],g)];
}

export function isOnGrid(p,{g=GRID_MINOR,origin=GRID_ORIGIN,tol=1e-6}={}){
 const q=snapToGrid(p,{g,origin});
 return Math.abs(q[0]-p[0])<=tol&&Math.abs(q[1]-p[1])<=tol;
}

/** Khoảng cách từ điểm tới mắt lưới gần nhất. */
export function gridOffset(p,opts={}){
 const q=snapToGrid(p,opts);
 return Math.hypot(q[0]-p[0],q[1]-p[1]);
}

/**
 * Đổi tọa độ chuột/ngón tay (clientX, clientY) sang tọa độ SVG bằng ma trận biến đổi thực của phần tử
 * (đã gồm viewBox, zoom, pan, toàn màn hình) – KHÔNG tính trực tiếp từ tọa độ màn hình.
 */
export function clientToSvg(svg,clientX,clientY){
 if(svg?.createSVGPoint&&svg.getScreenCTM){
  const m=svg.getScreenCTM();
  if(m){
   const pt=svg.createSVGPoint();pt.x=clientX;pt.y=clientY;
   const r=pt.matrixTransform(m.inverse());
   return [r.x,r.y];
  }
 }
 // dự phòng khi không có CTM: dựa vào viewBox và khung hiển thị
 const box=svg.getBoundingClientRect();
 const vb=svg.viewBox?.baseVal||{x:0,y:0,width:960,height:650};
 return [vb.x+(clientX-box.left)*vb.width/box.width,vb.y+(clientY-box.top)*vb.height/box.height];
}

/** Bắt điểm theo tọa độ chuột; trả về điểm gốc nếu tắt chế độ. */
export function snapClientPoint(svg,clientX,clientY,{enabled=true,g=GRID_MINOR,origin=GRID_ORIGIN}={}){
 const p=clientToSvg(svg,clientX,clientY);
 return enabled?snapToGrid(p,{g,origin}):p;
}

/** Bắt một tập điểm TỰ DO (map tên → tọa độ). Điểm phụ thuộc không được đưa vào hàm này. */
export function snapFreePoints(points,opts={}){
 const out={};
 for(const [k,p] of Object.entries(points))out[k]=snapToGrid(p,opts);
 return out;
}

/**
 * Chọn đầu mút B' gần B nhất sao cho đoạn AB nằm ngang/đứng dài một số CHẴN ô lưới,
 * khi đó trung điểm M cũng nằm trên mắt lưới (chỉ là thuận tiện bố trí dữ kiện, không phải phép dựng).
 */
export function evenCellEndpoint(A,B,{g=GRID_MINOR,origin=GRID_ORIGIN}={}){
 const a=snapToGrid(A,{g,origin});
 const horizontal=Math.abs(B[0]-A[0])>=Math.abs(B[1]-A[1]);
 const axis=horizontal?0:1;
 let n=Math.round((B[axis]-a[axis])/g);
 if(n%2!==0)n+=n>=0?1:-1;
 const b=[...a];
 b[axis]=a[axis]+n*g;
 b[1-axis]=a[1-axis];
 return [a,b];
}

/** Kiểm kê: tỉ lệ điểm nằm đúng mắt lưới – dùng cho báo cáo rà soát. */
export function auditGridPoints(points,opts={}){
 const rows=points.map(p=>({p,on:isOnGrid(p,opts),offset:gridOffset(p,opts)}));
 return {total:rows.length,onGrid:rows.filter(r=>r.on).length,rows};
}
