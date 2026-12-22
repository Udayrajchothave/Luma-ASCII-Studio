const ramps=[' .:-=+*#$%@',' .:;!ilIoxOX#@',' .-+*#@']

// Fit a rectangular grid while accounting for character height.
function grid(width,height,w,h,columns){
 const scale=Math.min(width/w,height/h),cols=Math.max(1,Math.round(w*scale/width*columns)),rows=Math.max(1,Math.round(h*scale/width*columns/1.22))
 return {cols,rows,cw:w*scale/cols,ch:h*scale/rows,left:(width-w*scale)/2,top:(height-h*scale)/2}
}

// Convert each sample to luminance and select a glyph from the active ramp.
function readGrid(canvas,img,g,contrast,brightness,style){
 if(canvas.width!==g.cols||canvas.height!==g.rows){canvas.width=g.cols;canvas.height=g.rows}
 const c=canvas.getContext('2d',{willReadFrequently:true})
 c.imageSmoothingQuality='high';c.fillStyle='black';c.fillRect(0,0,g.cols,g.rows);c.drawImage(img,0,0,g.cols,g.rows)
 const data=c.getImageData(0,0,g.cols,g.rows).data,chars=ramps[style],cells=[]
 for(let j=0;j<data.length;j+=4){
 let l=(data[j]*.299+data[j+1]*.587+data[j+2]*.114)/255
 let tone=Math.min(1,Math.max(0,((l**.73-.38)*contrast/100+.38+brightness/100)))
 let level=Math.round(tone*(chars.length-1))
 if(level)cells.push({key:j/4,x:(j/4%g.cols+.5)*g.cw+g.left,y:(Math.floor(j/4/g.cols)+.5)*g.ch+g.top,level})
 }
 return cells
}

// Cache glyphs in a single sprite sheet to avoid drawing text on every frame.
function glyphs(canvas,g,style,color){
 const ramp=ramps[style],s=Math.ceil(g.ch*1.6)
 canvas.width=s*ramp.length;canvas.height=s
 const c=canvas.getContext('2d')
 c.font='bold '+g.cw*1.36+'px "DejaVu Sans Mono", Consolas, monospace';c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle=color;c.strokeStyle=color;c.lineWidth=g.cw*.035
 for(let i=1;i<ramp.length;i++){
 const x=(i+.5)*s,y=s/2+g.ch*.31
 c.globalAlpha=Math.min(1,.44+i*.088)
 c.fillText(ramp[i],x,y)
 if(i>=ramp.length-3)c.strokeText(ramp[i],x,y)
 }
 return s
}

// Draw a frame with optional per-cell displacement.
function paint(c,atlas,s,cells,offset){
 c.fillStyle='#050507';c.fillRect(0,0,c.canvas.width,c.canvas.height)
 for(const cell of cells){
 const {x,y}=offset?offset(cell):cell
 c.drawImage(atlas,s*cell.level,0,s,s,Math.round(x-s/2),Math.round(y-s/2),s,s)
 }
}
