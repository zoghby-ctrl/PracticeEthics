// Hand-drawn night landscape. Geometry is kept inline so print and offline builds need no image loader.
function Pan({x,y}){
  return <g transform={'translate('+x+' '+y+')'}>
    <path d="M0 0 -33 69 M0 0 33 69 M0 0 -5 74" fill="none" stroke="#72431e" strokeWidth="2.4"/>
    <path d="M0 0 -33 69 M0 0 33 69 M0 0 -5 74" fill="none" stroke="#ffe2a1" strokeWidth="1.1"/>
    <circle r="3" fill="#ffda83"/>
    <ellipse cy="69" rx="36" ry="4.7" fill="#674322" stroke="#f9d899" strokeWidth="1.8"/>
    <path d="M-36 69 Q-30 88 0 89 Q30 88 36 69 Q0 77 -36 69" fill="url(#bronze)"/>
    <path d="M-35 71 Q0 78 35 71 M-26 81 Q0 93 26 81" fill="none" stroke="#ffe8ac" strokeWidth="1.4"/>
    <path d="M-7 88 Q0 99 7 88Z" fill="#e5aa51"/>
  </g>
}
export default function Landscape({night=false}){
  return <svg className="landscape" viewBox="0 0 510 310" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2=".18" y2="1">
        <stop stopColor={night?'#1f1e49':'#0d3c37'}/><stop offset=".55" stopColor={night?'#625992':'#438d7e'}/><stop offset="1" stopColor={night?'#de9e99':'#e3c785'}/>
      </linearGradient>
      <linearGradient id="landfade"><stop stopColor="white" stopOpacity="0"/><stop offset=".5" stopColor="white"/></linearGradient>
      <mask id="veil"><rect width="510" height="310" fill="url(#landfade)"/></mask>
      <linearGradient id="bronze"><stop stopColor="#945625"/><stop offset=".18" stopColor="#edb863"/><stop offset=".34" stopColor="#fff0b1"/><stop offset=".54" stopColor="#e3a449"/><stop offset=".77" stopColor="#996027"/><stop offset="1" stopColor="#f7cb76"/></linearGradient>
      <linearGradient id="rim" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#ffecad"/><stop offset=".42" stopColor="#f6c679"/><stop offset=".77" stopColor="#c78439"/><stop offset="1" stopColor="#76441c"/></linearGradient>
      <linearGradient id="sun" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#fff1bd"/><stop offset="1" stopColor="#efa45a"/></linearGradient>
      <radialGradient id="glow"><stop stopColor="#f7d18b" stopOpacity=".65"/><stop offset="1" stopColor="#ffd074" stopOpacity="0"/></radialGradient>
      <path id="tree" d="m0 0 -1 31 -3 -1 2 -3 -4 1 4 -6 -3 1 3 -6 -2 1 3 -8 -2 1zM0 0 1 31 5 30 3 26 6 26 2 22 4 22 2 16 4 17 1 10 3 11z"/>
      <path id="sparkle" d="M0 -6 Q.3 -.5 4 0 Q.3 .5 0 6 Q-.3 .5 -4 0 Q-.3 -.5 0 -6" fill="#ffe9ab"/>
      <filter id="paperGrain"><feTurbulence baseFrequency=".75" numOctaves="3" stitchTiles="stitch"/></filter>
    </defs>
    <g mask="url(#veil)">
      <rect width="510" height="310" fill="url(#sky)"/>
      <circle cx="360" cy="163" r="176" fill="url(#glow)"/>
      {[92,114,119,155].map(r=><circle key={r} cx="360" cy="167" r={r} fill="none" stroke="#ffdf95" strokeWidth=".7" opacity=".48"/>)}
      <circle cx="360" cy="167" r="85" fill="url(#sun)"/>
      {Array.from({length:52},(_,i)=><circle key={i} cx={101+i*79%409} cy={7+i*13%127} r={i%5?0.65:1.15} fill="#fff0cc" opacity={i%3===0?.8:.5}/>)}
      {[[175,125],[246,55],[274,93],[420,33],[478,90],[321,21],[113,181],[500,39]].map(([x,y])=><use key={x} href="#sparkle" x={x} y={y}/>)}
      <path d="M181 143Q204 137 223 141T272 141 M398 129Q467 125 506 127 M214 154L315 154 M431 142L492 142" stroke="#ffedb4" strokeWidth=".7" opacity=".72" fill="none"/>
      <path d="M0 186 128 173 185 184 216 172 232 174 260 163 274 169 308 159 328 172 344 174 357 176 391 164 417 168 458 152 472 155 510 148V310H0Z" fill={night?'#6f6081':'#769883'}/>
      <path d="M0 160 83 153 117 174 143 171 172 182 200 179 249 197 301 204 345 201 387 191 427 179 449 183 492 160 510 164V310H0Z" fill={night?'#514d78':'#487e6b'}/>
      <path d="M0 187 117 155 175 194 215 204 245 213 279 214 337 224H510V310H0Z" fill={night?'#343562':'#286357'}/>
      <path d="M187 225 228 209 275 219 Q346 213 465 205L510 280H147Z" fill={night?'#9f7792':'#9da780'}/>
      {Array.from({length:17},(_,i)=><path d={'M'+(170+i*59%250)+' '+(221+i*2.8)+'h'+(14+i*17%70)} key={i} stroke="#fce4ab" strokeWidth="1.4" opacity=".65"/>)}
      <path d="M385 231Q440 216 466 198L510 182V300H381Z" fill={night?'#343362':'#245a50'}/>
      {Array.from({length:26},(_,i)=><use key={i} href="#tree" transform={'translate('+(399+i*4.6)+' '+(219-i*2.35-i*19%13)+') scale('+(0.35+i*0.021)+')'} fill={night?'#343362':'#245a50'}/>)}
      <path d="M0 200Q87 188 152 220T300 249L384 254Q439 231 479 229L510 215V310H0Z" fill={night?'#242348':'#12453c'}/>
      {Array.from({length:33},(_,i)=><use key={i} href="#tree" transform={'translate('+(64+i*5)+' '+(169+i*2.15-i*19%21)+') scale('+(1.9-i*.042)+')'} fill={night?'#242348':'#12453c'}/>)}
      <path d="M0 217C125 200 183 256 258 271Q300 283 341 278L510 238V310H0Z" fill={night?'#161735':'#0a332e'}/>
      <path d="M0 255Q214 269 283 286T510 247V310H0Z" fill="#082925"/>
      <g stroke="#fad287" fill="none" opacity=".4" strokeWidth=".7">
        {Array.from({length:8},(_,i)=><path key={i} transform={'translate(0 '+i*5+')'} d="M32 234C139 207 172 250 246 268T380 266Q461 233 525 246"/>)}
      </g>
    </g>
    <g transform="translate(356 0)">
      <ellipse cy="294" rx="119" ry="11" fill="#021814" opacity=".5"/>
      <path d="M-77 266 54 266 71 274V296H-77Z" fill="#35655b"/>
      <path d="M-76 265H45V296H-76Z" fill="#183d37"/><path d="M45 264H74V296H45Z" fill="#0f2c29"/>
      {Array.from({length:10},(_,i)=><path key={i} d={'M'+(-70+i*12)+' 296v-21q3-6 6 0v21'} fill="#0e2c28" stroke="#47695c" strokeWidth="1.3"/>)}
      <path d="M-83 257H78V266H-83ZM-92 296H88V306H-92Z" fill="#284f45" stroke="#b79a5f" strokeWidth="1.5"/>
      <path d="M-83 258H52V263H-83ZM-92 296H63V299H-92Z" fill="#668377"/>
      <path d="M-56 255Q-56 246 -31 243L-22 237H22L31 243Q56 246 56 255Z" fill="url(#bronze)"/>
      <rect x="-55" y="251" width="110" height="6" rx="3" fill="url(#rim)"/>
      <path d="M-12 234Q-4 201 -4 95H4Q4 201 12 234ZM-24 241Q-17 216 -10 210H10Q17 216 24 241Z" fill="url(#bronze)" stroke="#845522" strokeWidth="1"/>
      {[104,113,202,210,233,238].map((y,i)=><rect key={y} x={i>3?-25:-11} y={y} width={i>3?50:22} height={i>3?6:5} rx="3" fill="url(#rim)"/>)}
      <path d="M-5 86V66L-9 59 0 35 9 59 5 66V86Z" fill="url(#bronze)"/>
      <ellipse cy="49" rx="6" ry="9" fill="url(#bronze)"/>
      <g transform="rotate(-6 0 93)"><path d="M-94 105Q-69 90 -54 93C-34 95 -24 80 0 80S34 95 54 93Q69 90 94 105L90 111Q70 102 52 104C34 106 22 95 0 95S-34 106 -52 104Q-70 102 -90 111Z" fill="url(#rim)" stroke="#855526" strokeWidth="1"/>
        <path d="M-92 104Q-65 94 -52 96C-32 98 -19 84 0 84S32 98 52 96Q65 94 92 104" fill="none" stroke="#ffe9a1" strokeWidth="1.5"/>
        {[-91,91].map(x=><circle cx={x} cy="106" r="6" fill="url(#bronze)" stroke="#ffda8c" key={x}/>)}</g>
      <circle cy="91" r="16" fill="url(#bronze)" stroke="#f7da8b" strokeWidth="1.5"/>
      <circle cy="91" r="10" fill="#234b40" stroke="#8c5928" strokeWidth="2"/><use href="#sparkle" y="91"/>
      <Pan x={-89} y={116}/><Pan x={92} y={97}/>
      <use href="#sparkle" x="11" y="77"/><use href="#sparkle" x="-109" y="189"/>
    </g>
    <rect width="510" height="310" filter="url(#paperGrain)" opacity=".063" style={{mixBlendMode:'overlay'}}/>
  </svg>;
}