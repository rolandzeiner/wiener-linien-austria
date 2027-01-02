/*! Wiener Linien Austria — bundled by Rolldown. Edit sources in src/, then `npm run build`. */
/**
* @license
* Copyright 2019 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var e=globalThis,t=e.ShadowRoot&&(e.ShadyCSS===void 0||e.ShadyCSS.nativeShadow)&&`adoptedStyleSheets`in Document.prototype&&`replace`in CSSStyleSheet.prototype,n=Symbol(),r=/* @__PURE__ */ new WeakMap,i=class{constructor(e,t,r){if(this._$cssResult$=!0,r!==n)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,n=this.t;if(t&&e===void 0){let t=n!==void 0&&n.length===1;t&&(e=r.get(n)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),t&&r.set(n,e))}return e}toString(){return this.cssText}},a=e=>new i(typeof e==`string`?e:e+``,void 0,n),o=(e,...t)=>new i(e.length===1?e[0]:t.reduce((t,n,r)=>t+(e=>{if(!0===e._$cssResult$)return e.cssText;if(typeof e==`number`)return e;throw Error(`Value passed to 'css' function must be a 'css' function result: `+e+`. Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.`)})(n)+e[r+1],e[0]),e,n),s=(n,r)=>{if(t)n.adoptedStyleSheets=r.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let t of r){let r=document.createElement(`style`),i=e.litNonce;i!==void 0&&r.setAttribute(`nonce`,i),r.textContent=t.cssText,n.appendChild(r)}},c=t?e=>e:e=>e instanceof CSSStyleSheet?(e=>{let t=``;for(let n of e.cssRules)t+=n.cssText;return a(t)})(e):e,{is:l,defineProperty:u,getOwnPropertyDescriptor:d,getOwnPropertyNames:f,getOwnPropertySymbols:p,getPrototypeOf:m}=Object,h=globalThis,g=h.trustedTypes,_=g?g.emptyScript:``,v=h.reactiveElementPolyfillSupport,y=(e,t)=>e,b={toAttribute(e,t){
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
switch(t){case Boolean:e=e?_:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},x=(e,t)=>!l(e,t),S={attribute:!0,type:String,converter:b,reflect:!1,useDefault:!1,hasChanged:x};Symbol.metadata??=Symbol(`metadata`),h.litPropertyMetadata??=/* @__PURE__ */ new WeakMap;var C=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=S){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??S}static _$Ei(){if(this.hasOwnProperty(y(`elementProperties`)))return;let e=m(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(y(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(y(`properties`))){let e=this.properties,t=[...f(e),...p(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=/* @__PURE__ */ new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=/* @__PURE__ */ new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=/* @__PURE__ */ new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=/* @__PURE__ */ new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?b:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?b:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??x)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=/* @__PURE__ */ new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=/* @__PURE__ */ new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{(e=this.shouldUpdate(t))?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=/* @__PURE__ */ new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};C.elementStyles=[],C.shadowRootOptions={mode:`open`},C[y(`elementProperties`)]=/* @__PURE__ */ new Map,C[y(`finalized`)]=/* @__PURE__ */ new Map,v?.({ReactiveElement:C}),(h.reactiveElementVersions??=[]).push(`2.1.2`);
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var w=globalThis,ee=e=>e,T=w.trustedTypes,E=T?T.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,D=`$lit$`,O=`lit$${Math.random().toFixed(9).slice(2)}$`,te=`?`+O,ne=`<${te}>`,k=document,re=()=>k.createComment(``),ie=e=>e===null||typeof e!=`object`&&typeof e!=`function`,ae=Array.isArray,oe=e=>ae(e)||typeof e?.[Symbol.iterator]==`function`,se=`[ 	
\f\r]`,ce=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,le=/-->/g,ue=/>/g,A=RegExp(`>|${se}(?:([^\\s"'>=/]+)(${se}*=${se}*(?:[^ 	
\r"'\`<>=]|("|')|))|$)`,`g`),de=/'/g,et=/"/g,tt=/^(?:script|style|textarea|title)$/i,j=(e=>(t,...n)=>({_$litType$:e,strings:t,values:n}))(1),M=Symbol.for(`lit-noChange`),N=Symbol.for(`lit-nothing`),nt=/* @__PURE__ */ new WeakMap,P=k.createTreeWalker(k,129);function rt(e,t){if(!ae(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return E===void 0?t:E.createHTML(t)}var it=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=ce;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,(c=o.exec(n))!==null);)u=o.lastIndex,o===ce?c[1]===`!--`?o=le:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=A):(tt.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=A):o=ue:o===A?c[0]===`>`?(o=i??ce,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?A:c[3]===`"`?et:de):o===et||o===de?o=A:o===le||o===ue?o=ce:(o=A,i=void 0);let d=o===A&&e[t+1].startsWith(`/>`)?` `:``;a+=o===ce?n+ne:l>=0?(r.push(s),n.slice(0,l)+D+n.slice(l)+O+d):n+O+(l===-2?t:d)}return[rt(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},at=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=it(t,n);if(this.el=e.createElement(l,r),P.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=P.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(D)){let t=u[o++],n=i.getAttribute(e).split(O),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?lt:r[1]===`?`?ut:r[1]===`@`?dt:ct}),i.removeAttribute(e)}else e.startsWith(O)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(tt.test(i.tagName)){let e=i.textContent.split(O),t=e.length-1;if(t>0){i.textContent=T?T.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],re()),P.nextNode(),c.push({type:2,index:++a});i.append(e[t],re())}}}else if(i.nodeType===8){if(i.data===te)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(O,e+1))!==-1;)c.push({type:7,index:a}),e+=O.length-1}}a++}}static createElement(e,t){let n=k.createElement(`template`);return n.innerHTML=e,n}};function F(e,t,n=e,r){if(t===M)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=ie(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e))._$AT(e,n,r),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=F(e,i._$AS(e,t.values),i,r)),t}var ot=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??k).importNode(t,!0);P.currentNode=r;let i=P.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new st(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new en(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=P.nextNode(),a++)}return P.currentNode=k,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},st=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=N,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=F(this,e,t),ie(e)?e===N||e==null||e===``?(this._$AH!==N&&this._$AR(),this._$AH=N):e!==this._$AH&&e!==M&&this._(e):e._$litType$===void 0?e.nodeType===void 0?oe(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==N&&ie(this._$AH)?this._$AA.nextSibling.data=e:this.T(k.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=at.createElement(rt(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new ot(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=nt.get(e.strings);return t===void 0&&nt.set(e.strings,t=new at(e)),t}k(t){ae(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(re()),this.O(re()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=ee(e).nextSibling;ee(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},ct=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=N,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(/* @__PURE__ */ new String),this.strings=n):this._$AH=N}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=F(this,e,t,0),(a=!ie(e)||e!==this._$AH&&e!==M)&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)(s=F(this,r[n+o],t,o))===M&&(s=this._$AH[o]),a||=!ie(s)||s!==this._$AH[o],s===N?e=N:e!==N&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===N?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},lt=class extends ct{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===N?void 0:e}},ut=class extends ct{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==N)}},dt=class extends ct{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=F(this,e,t,0)??N)===M)return;let n=this._$AH,r=e===N&&n!==N||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==N&&(n===N||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},en=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){F(this,e)}},tn={M:D,P:O,A:te,C:1,L:it,R:ot,D:oe,V:F,I:st,H:ct,N:ut,U:dt,B:lt,F:en};(0,w.litHtmlPolyfillSupport)?.(at,st),(w.litHtmlVersions??=[]).push(`3.3.3`);var nn=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new st(t.insertBefore(re(),e),e,void 0,n??{})}return i._$AI(e),i},rn=globalThis,I=class extends C{constructor(){
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=nn(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return M}};I._$litElement$=!0,I.finalized=!0,rn.litElementHydrateSupport?.({LitElement:I}),(0,rn.litElementPolyfillSupport)?.({LitElement:I}),(rn.litElementVersions??=[]).push(`4.2.2`);
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var an=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer(()=>{customElements.define(e,t)})},on={attribute:!0,type:String,converter:b,reflect:!1,hasChanged:x},sn=(e=on,t,n)=>{
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=/* @__PURE__ */ new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e,!0,n)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e,!0,n)}}throw Error(`Unsupported decorator location: `+r)};function cn(e){return(t,n)=>typeof n==`object`?sn(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/function L(e){return cn({...e,state:!0,attribute:!1})}
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var R={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},ln=e=>(...t)=>({_$litDirective$:e,values:t}),un=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}},z=ln(class extends un{constructor(e){
/**
* @license
* Copyright 2018 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
if(super(e),e.type!==R.ATTRIBUTE||e.name!==`class`||e.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(e){return` `+Object.keys(e).filter(t=>e[t]).join(` `)+` `}update(e,[t]){if(this.st===void 0){this.st=/* @__PURE__ */ new Set,e.strings!==void 0&&(this.nt=new Set(e.strings.join(` `).split(/\s/).filter(e=>e!==``)));for(let e in t)t[e]&&!this.nt?.has(e)&&this.st.add(e);return this.render(t)}let n=e.element.classList;for(let e of this.st)e in t||(n.remove(e),this.st.delete(e));for(let e in t){let r=!!t[e];r===this.st.has(e)||this.nt?.has(e)||(r?(n.add(e),this.st.add(e)):(n.remove(e),this.st.delete(e)))}return M}}),dn=`important`,er=` !`+dn,B=ln(class extends un{constructor(e){
/**
* @license
* Copyright 2018 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
if(super(e),e.type!==R.ATTRIBUTE||e.name!==`style`||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let r=e[n];return r==null?t:t+`${n=n.includes(`-`)?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,`-$&`).toLowerCase()}:${r};`},``)}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let e of this.ft)t[e]??(this.ft.delete(e),e.includes(`-`)?n.removeProperty(e):n[e]=null);for(let e in t){let r=t[e];if(r!=null){this.ft.add(e);let t=typeof r==`string`&&r.endsWith(er);e.includes(`-`)||t?n.setProperty(e,t?r.slice(0,-11):r,t?dn:``):n[e]=r}}return M}}),tr=null,nr=class{};nr.render=function(e,t){tr(e,t)},self.QrCreator=nr,(function(e){function t(t,n,r,i){var a={},o=e(r,n);o.u(t),o.J(),i||=0;var s=o.h(),c=o.h()+2*i;return a.text=t,a.level=n,a.version=r,a.O=c,a.a=function(e,t){return e-=i,t-=i,0>e||e>=s||0>t||t>=s?!1:o.a(e,t)},a}function n(e,t,n,r,i,a,o,s,c,l){function u(t,n,r,i,o,s,c){t?(e.lineTo(n+s,r+c),e.arcTo(n,r,i,o,a)):e.lineTo(n,r)}o?e.moveTo(t+a,n):e.moveTo(t,n),u(s,r,n,r,i,-a,0),u(c,r,i,t,i,0,-a),u(l,t,i,t,n,a,0),u(o,t,n,r,n,0,a)}function r(e,t,n,r,i,a,o,s,c,l){function u(t,n,r,i){e.moveTo(t+r,n),e.lineTo(t,n),e.lineTo(t,n+i),e.arcTo(t,n,t+r,n,a)}o&&u(t,n,a,a),s&&u(r,n,-a,a),c&&u(r,i,-a,-a),l&&u(t,i,a,-a)}function i(e,t){var n=t.fill;if(typeof n==`string`)e.fillStyle=n;else{var r=n.type,i=n.colorStops;if(n=n.position.map(e=>Math.round(e*t.size)),r===`linear-gradient`)var a=e.createLinearGradient.apply(e,n);else if(r===`radial-gradient`)a=e.createRadialGradient.apply(e,n);else throw Error(`Unsupported fill`);i.forEach(([e,t])=>{a.addColorStop(e,t)}),e.fillStyle=a}}function a(e,a){e:{var o=a.text,s=a.v,c=a.N,l=a.K,u=a.P;for(c=Math.max(1,c||1),l=Math.min(40,l||40);c<=l;c+=1)try{var d=t(o,s,c,u);break e}catch{}d=void 0}if(!d)return null;for(o=e.getContext(`2d`),a.background&&(o.fillStyle=a.background,o.fillRect(a.left,a.top,a.size,a.size)),s=d.O,l=a.size/s,o.beginPath(),u=0;u<s;u+=1)for(c=0;c<s;c+=1){var f=o,p=a.left+c*l,m=a.top+u*l,h=u,g=c,_=d.a,v=p+l,y=m+l,b=h-1,x=h+1,S=g-1,C=g+1,w=Math.floor(Math.min(.5,Math.max(0,a.R))*l),ee=_(h,g),T=_(b,S),E=_(b,g);b=_(b,C);var D=_(h,C);C=_(x,C),g=_(x,g),x=_(x,S),h=_(h,S),p=Math.round(p),m=Math.round(m),v=Math.round(v),y=Math.round(y),ee?n(f,p,m,v,y,w,!E&&!h,!E&&!D,!g&&!D,!g&&!h):r(f,p,m,v,y,w,E&&h&&T,E&&D&&b,g&&D&&C,g&&h&&x)}return i(o,a),o.fill(),e}var o={minVersion:1,maxVersion:40,ecLevel:`L`,left:0,top:0,size:200,fill:`#000`,background:null,text:`no text`,radius:.5,quiet:0};tr=function(e,t){var n={};Object.assign(n,o,e),n.N=n.minVersion,n.K=n.maxVersion,n.v=n.ecLevel,n.left=n.left,n.top=n.top,n.size=n.size,n.fill=n.fill,n.background=n.background,n.text=n.text,n.R=n.radius,n.P=n.quiet,t instanceof HTMLCanvasElement?((t.width!==n.size||t.height!==n.size)&&(t.width=n.size,t.height=n.size),t.getContext(`2d`).clearRect(0,0,t.width,t.height),a(t,n)):(e=document.createElement(`canvas`),e.width=n.size,e.height=n.size,n=a(e,n),t.appendChild(n))}})(function(){function e(e){var t=n.s(e);return{S:function(){return 4},b:function(){return t.length},write:function(e){for(var n=0;n<t.length;n+=1)e.put(t[n],8)}}}function t(){var e=[],t=0,n={B:function(){return e},c:function(t){return(e[Math.floor(t/8)]>>>7-t%8&1)==1},put:function(e,t){for(var r=0;r<t;r+=1)n.m((e>>>t-r-1&1)==1)},f:function(){return t},m:function(n){var r=Math.floor(t/8);e.length<=r&&e.push(0),n&&(e[r]|=128>>>t%8),t+=1}};return n}function n(n,o){function c(e,t){for(var n=-1;7>=n;n+=1)if(!(-1>=e+n||f<=e+n))for(var r=-1;7>=r;r+=1)-1>=t+r||f<=t+r||(d[e+n][t+r]=0<=n&&6>=n&&(r==0||r==6)||0<=r&&6>=r&&(n==0||n==6)||2<=n&&4>=n&&2<=r&&4>=r)}function l(e,i){for(var o=f=4*n+17,l=Array(o),h=0;h<o;h+=1){l[h]=Array(o);for(var g=0;g<o;g+=1)l[h][g]=null}for(d=l,c(0,0),c(f-7,0),c(0,f-7),o=a.G(n),l=0;l<o.length;l+=1)for(h=0;h<o.length;h+=1){g=o[l];var _=o[h];if(d[g][_]==null)for(var v=-2;2>=v;v+=1)for(var y=-2;2>=y;y+=1)d[g+v][_+y]=v==-2||v==2||y==-2||y==2||v==0&&y==0}for(o=8;o<f-8;o+=1)d[o][6]??(d[o][6]=o%2==0);for(o=8;o<f-8;o+=1)d[6][o]??(d[6][o]=o%2==0);for(o=a.w(u<<3|i),l=0;15>l;l+=1)h=!e&&(o>>l&1)==1,d[6>l?l:8>l?l+1:f-15+l][8]=h,d[8][8>l?f-l-1:9>l?15-l:14-l]=h;if(d[f-8][8]=!e,7<=n){for(o=a.A(n),l=0;18>l;l+=1)h=!e&&(o>>l&1)==1,d[Math.floor(l/3)][l%3+f-8-3]=h;for(l=0;18>l;l+=1)h=!e&&(o>>l&1)==1,d[l%3+f-8-3][Math.floor(l/3)]=h}if(p==null){for(e=s.I(n,u),o=t(),l=0;l<m.length;l+=1)h=m[l],o.put(4,4),o.put(h.b(),a.f(4,n)),h.write(o);for(l=h=0;l<e.length;l+=1)h+=e[l].j;if(o.f()>8*h)throw Error(`code length overflow. (`+o.f()+`>`+8*h+`)`);for(o.f()+4<=8*h&&o.put(0,4);o.f()%8!=0;)o.m(!1);for(;!(o.f()>=8*h)&&(o.put(236,8),!(o.f()>=8*h));)o.put(17,8);var b=0;for(h=l=0,g=Array(e.length),_=Array(e.length),v=0;v<e.length;v+=1){var x=e[v].j,S=e[v].o-x;for(l=Math.max(l,x),h=Math.max(h,S),g[v]=Array(x),y=0;y<g[v].length;y+=1)g[v][y]=255&o.B()[y+b];for(b+=x,y=a.C(S),x=r(g[v],y.b()-1).l(y),_[v]=Array(y.b()-1),y=0;y<_[v].length;y+=1)S=y+x.b()-_[v].length,_[v][y]=0<=S?x.c(S):0}for(y=o=0;y<e.length;y+=1)o+=e[y].o;for(o=Array(o),y=b=0;y<l;y+=1)for(v=0;v<e.length;v+=1)y<g[v].length&&(o[b]=g[v][y],b+=1);for(y=0;y<h;y+=1)for(v=0;v<e.length;v+=1)y<_[v].length&&(o[b]=_[v][y],b+=1);p=o}for(e=p,o=-1,l=f-1,h=7,g=0,i=a.F(i),_=f-1;0<_;_-=2)for(_==6&&--_;;){for(v=0;2>v;v+=1)d[l][_-v]??(y=!1,g<e.length&&(y=(e[g]>>>h&1)==1),i(l,_-v)&&(y=!y),d[l][_-v]=y,--h==-1&&(g+=1,h=7));if(l+=o,0>l||f<=l){l-=o,o=-o;break}}}var u=i[o],d=null,f=0,p=null,m=[],h={u:function(t){t=e(t),m.push(t),p=null},a:function(e,t){if(0>e||f<=e||0>t||f<=t)throw Error(e+`,`+t);return d[e][t]},h:function(){return f},J:function(){for(var e=0,t=0,n=0;8>n;n+=1){l(!0,n);var r=a.D(h);(n==0||e>r)&&(e=r,t=n)}l(!1,t)}};return h}function r(e,t){if(e.length===void 0)throw Error(e.length+`/`+t);var n=function(){for(var n=0;n<e.length&&e[n]==0;)n+=1;for(var r=Array(e.length-n+t),i=0;i<e.length-n;i+=1)r[i]=e[i+n];return r}(),i={c:function(e){return n[e]},b:function(){return n.length},multiply:function(e){for(var t=Array(i.b()+e.b()-1),n=0;n<i.b();n+=1)for(var a=0;a<e.b();a+=1)t[n+a]^=o.i(o.g(i.c(n))+o.g(e.c(a)));return r(t,0)},l:function(e){if(0>i.b()-e.b())return i;for(var t=o.g(i.c(0))-o.g(e.c(0)),n=Array(i.b()),a=0;a<i.b();a+=1)n[a]=i.c(a);for(a=0;a<e.b();a+=1)n[a]^=o.i(o.g(e.c(a))+t);return r(n,0).l(e)}};return i}n.s=function(e){for(var t=[],n=0;n<e.length;n++){var r=e.charCodeAt(n);128>r?t.push(r):2048>r?t.push(192|r>>6,128|r&63):55296>r||57344<=r?t.push(224|r>>12,128|r>>6&63,128|r&63):(n++,r=65536+((r&1023)<<10|e.charCodeAt(n)&1023),t.push(240|r>>18,128|r>>12&63,128|r>>6&63,128|r&63))}return t};var i={L:1,M:0,Q:3,H:2},a=function(){function e(e){for(var t=0;e!=0;)t+=1,e>>>=1;return t}var t=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]];return{w:function(t){for(var n=t<<10;0<=e(n)-e(1335);)n^=1335<<e(n)-e(1335);return(t<<10|n)^21522},A:function(t){for(var n=t<<12;0<=e(n)-e(7973);)n^=7973<<e(n)-e(7973);return t<<12|n},G:function(e){return t[e-1]},F:function(e){switch(e){case 0:return function(e,t){return(e+t)%2==0};case 1:return function(e){return e%2==0};case 2:return function(e,t){return t%3==0};case 3:return function(e,t){return(e+t)%3==0};case 4:return function(e,t){return(Math.floor(e/2)+Math.floor(t/3))%2==0};case 5:return function(e,t){return e*t%2+e*t%3==0};case 6:return function(e,t){return(e*t%2+e*t%3)%2==0};case 7:return function(e,t){return(e*t%3+(e+t)%2)%2==0};default:throw Error(`bad maskPattern:`+e)}},C:function(e){for(var t=r([1],0),n=0;n<e;n+=1)t=t.multiply(r([1,o.i(n)],0));return t},f:function(e,t){if(e!=4||1>t||40<t)throw Error(`mode: `+e+`; type: `+t);return 10>t?8:16},D:function(e){for(var t=e.h(),n=0,r=0;r<t;r+=1)for(var i=0;i<t;i+=1){for(var a=0,o=e.a(r,i),s=-1;1>=s;s+=1)if(!(0>r+s||t<=r+s))for(var c=-1;1>=c;c+=1)0>i+c||t<=i+c||(s!=0||c!=0)&&o==e.a(r+s,i+c)&&(a+=1);5<a&&(n+=3+a-5)}for(r=0;r<t-1;r+=1)for(i=0;i<t-1;i+=1)a=0,e.a(r,i)&&(a+=1),e.a(r+1,i)&&(a+=1),e.a(r,i+1)&&(a+=1),e.a(r+1,i+1)&&(a+=1),(a==0||a==4)&&(n+=3);for(r=0;r<t;r+=1)for(i=0;i<t-6;i+=1)e.a(r,i)&&!e.a(r,i+1)&&e.a(r,i+2)&&e.a(r,i+3)&&e.a(r,i+4)&&!e.a(r,i+5)&&e.a(r,i+6)&&(n+=40);for(i=0;i<t;i+=1)for(r=0;r<t-6;r+=1)e.a(r,i)&&!e.a(r+1,i)&&e.a(r+2,i)&&e.a(r+3,i)&&e.a(r+4,i)&&!e.a(r+5,i)&&e.a(r+6,i)&&(n+=40);for(i=a=0;i<t;i+=1)for(r=0;r<t;r+=1)e.a(r,i)&&(a+=1);return n+=Math.abs(100*a/t/t-50)/5*10}}}(),o=function(){for(var e=Array(256),t=Array(256),n=0;8>n;n+=1)e[n]=1<<n;for(n=8;256>n;n+=1)e[n]=e[n-4]^e[n-5]^e[n-6]^e[n-8];for(n=0;255>n;n+=1)t[e[n]]=n;return{g:function(e){if(1>e)throw Error(`glog(`+e+`)`);return t[e]},i:function(t){for(;0>t;)t+=255;for(;256<=t;)t-=255;return e[t]}}}(),s=function(){function e(e,n){switch(n){case i.L:return t[4*(e-1)];case i.M:return t[4*(e-1)+1];case i.Q:return t[4*(e-1)+2];case i.H:return t[4*(e-1)+3]}}var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]];return{I:function(t,n){var r=e(t,n);if(r===void 0)throw Error(`bad rs block @ typeNumber:`+t+`/errorCorrectLevel:`+n);t=r.length/3,n=[];for(var i=0;i<t;i+=1)for(var a=r[3*i],o=r[3*i+1],s=r[3*i+2],c=0;c<a;c+=1){var l=s,u={};u.o=o,u.j=l,n.push(u)}return n}}}();return n}());var rr=QrCreator,ir=o`:host {
display: block;
container-type: inline-size;
container-name: wlcard;
--wl-accent: var(--primary-color);
--wl-badge-pad-x: 8px;
--wl-badge-width: calc(0.85rem * 2.4 + var(--wl-badge-pad-x) * 2);
--stops-ahead-dot-size: 10px;
--stops-ahead-line-width: 2px;
--stops-ahead-name-gap: var(--ha-space-2, 8px);
--wl-row-pad-left: calc(
var(--stops-ahead-dot-size) / 2 - var(--stops-ahead-line-width) / 2
);
--wl-accent-text: var(--primary-text-color);
--wl-rt:      var(--success-color, #43a047);
--wl-warning: var(--warning-color, #ffa000);
--wl-error:   var(--error-color,   #db4437);
--wl-info:    var(--info-color,    #1565c0);
--wl-warning-text: color-mix(in srgb, var(--wl-warning) 50%, var(--primary-text-color));
--wl-error-text:   color-mix(in srgb, var(--wl-error) 70%, var(--primary-text-color));
--wl-rt-text:      color-mix(in srgb, var(--wl-rt) 70%, var(--primary-text-color));
--wl-quiet-on-tint: color-mix(in srgb, var(--secondary-text-color) 70%, var(--primary-text-color));
--wl-a11y:    #0072CE;
--wl-cooling: #3276AE;
--wl-strike-ground: var(--ha-card-background, var(--card-background-color, #fff));
--wl-radius-sm: var(--ha-border-radius-sm, 4px);
--wl-radius-md: var(--ha-border-radius-md, 8px);
--wl-radius-lg: var(--ha-card-border-radius, var(--ha-border-radius-lg, 12px));
--wl-pad-x:     var(--ha-space-4, 16px);
--wl-pad-y:     var(--ha-space-3, 12px);
--wl-row-gap:   var(--ha-space-3, 12px);
--wl-tile-size: 40px;
--wl-metric-size: 2.25rem;
}
ha-card {
overflow: hidden;
}
:host([layout="grid"]),
:host([layout="panel"]) {
block-size: 100%;
}
:host([layout="grid"]) ha-card,
:host([layout="panel"]) ha-card {
block-size: 100%;
}
ha-card.fixed-height {
display: flex;
flex-direction: column;
}
ha-card.fixed-height > .wrap {
flex: 1 1 auto;
min-block-size: 0;
overflow-y: auto;
scroll-padding-block: 4px;
}
.wrap {
display: flex;
flex-direction: column;
gap: var(--wl-row-gap);
padding: var(--wl-pad-y) var(--wl-pad-x);
}
.tabbar {
display: flex;
flex: none;
align-items: stretch;
height: 44px;
padding: 0 14px;
border-bottom: 1px solid var(--divider-color, rgba(255, 255, 255, 0.12));
}
.tabs-viewport {
--wl-tab-clear: 26px;
--wl-tab-fade: 56px;
position: relative;
display: flex;
flex: 1;
min-width: 0;
}
.tabs {
position: relative;
display: flex;
flex: 1;
min-width: 0;
overflow-x: auto;
scrollbar-width: none;
overscroll-behavior-x: contain;
--wl-clear-start: 0px;
--wl-clear-end: 0px;
--wl-fade-start: 0px;
--wl-fade-end: 0px;
mask-image: linear-gradient(
to right,
transparent 0,
transparent var(--wl-clear-start),
#000 var(--wl-fade-start),
#000 calc(100% - var(--wl-fade-end)),
transparent calc(100% - var(--wl-clear-end)),
transparent 100%
);
}
.fade-start .tabs {
--wl-clear-start: var(--wl-tab-clear);
--wl-fade-start: var(--wl-tab-fade);
}
.fade-end .tabs {
--wl-clear-end: var(--wl-tab-clear);
--wl-fade-end: var(--wl-tab-fade);
}
.tabs:dir(rtl) {
mask-image: linear-gradient(
to left,
transparent 0,
transparent var(--wl-clear-start),
#000 var(--wl-fade-start),
#000 calc(100% - var(--wl-fade-end)),
transparent calc(100% - var(--wl-clear-end)),
transparent 100%
);
}
.tab-scroll {
position: absolute;
top: 50%;
z-index: 1;
display: flex;
align-items: center;
justify-content: center;
width: 32px;
height: 32px;
padding: 0;
border: none;
border-radius: 50%;
background: transparent;
color: var(--secondary-text-color);
cursor: pointer;
opacity: 0;
pointer-events: none;
transform: translateY(-50%);
transition: opacity var(--ha-animation-duration-fast, 150ms) ease, background-color var(--ha-animation-duration-fast, 150ms) ease, color var(--ha-animation-duration-fast, 150ms) ease;
}
.tab-scroll--start {
inset-inline-start: -6px;
}
.tab-scroll--end {
inset-inline-end: -6px;
}
.tab-scroll.visible {
opacity: 1;
pointer-events: auto;
}
.tab-scroll:hover {
background: color-mix(in srgb, var(--primary-color) 12%, transparent);
color: var(--primary-text-color);
}
.tab-scroll ha-icon {
--mdc-icon-size: 20px;
display: flex;
}
.tab-scroll--start ha-icon:dir(rtl),
.tab-scroll--end ha-icon:dir(rtl) {
transform: scaleX(-1);
}
.tabs::-webkit-scrollbar {
display: none;
}
.tab-actions {
display: flex;
align-items: center;
justify-content: flex-end;
gap: 2px;
flex: 0 0 auto;
padding-left: 8px;
}
.tab-actions.reserved {
min-width: 66px;
}
.tab-actions .icon-action {
width: 32px;
height: 32px;
}
.tab-actions .icon-action ha-icon {
--mdc-icon-size: 18px;
}
.tab {
flex: 1 0 auto;
min-width: 0;
padding: 0 12px;
background: none;
border: none;
color: var(--secondary-text-color);
font-family: inherit;
font-size: 0.85rem;
font-weight: 500;
cursor: pointer;
white-space: nowrap;
overflow: hidden;
text-overflow: ellipsis;
transition: color var(--ha-animation-duration-fast, 150ms) ease, box-shadow var(--ha-animation-duration-fast, 150ms) ease;
}
.tab:hover {
color: var(--primary-text-color);
}
.tab.active {
color: var(--primary-color);
font-weight: var(--ha-font-weight-bold, 700);
box-shadow: inset 0 -2px 0 var(--primary-color);
}
.station {
position: relative;
display: flex;
flex-direction: column;
gap: var(--wl-row-gap);
background-image: radial-gradient(
ellipse 80% 70% at top left,
color-mix(in srgb, var(--wl-accent) 6%, transparent),
transparent 70%
);
}
.station + .station {
margin-top: var(--wl-row-gap);
padding-top: var(--wl-row-gap);
border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
}
.head {
display: flex;
align-items: center;
gap: 12px;
}
.icon-tile {
width: var(--wl-tile-size);
height: var(--wl-tile-size);
border-radius: var(--wl-radius-md);
background: color-mix(in srgb, var(--wl-accent) 18%, transparent);
color: var(--wl-accent-text);
display: inline-flex;
align-items: center;
justify-content: center;
flex-shrink: 0;
forced-color-adjust: none;
}
.icon-tile ha-icon {
--mdc-icon-size: 22px;
}
.title-block {
display: flex;
flex-direction: column;
min-width: 0;
flex: 1;
}
.title {
margin: 0;
font-size: var(--ha-font-size-m, 14px);
font-weight: 600;
color: var(--primary-text-color);
line-height: 1.2;
overflow: hidden;
text-overflow: ellipsis;
white-space: nowrap;
}
.subtitle {
margin: 2px 0 0;
font-size: 0.75rem;
color: var(--secondary-text-color);
line-height: 1.2;
overflow: hidden;
text-overflow: ellipsis;
white-space: nowrap;
}
.head-actions {
display: inline-flex;
align-items: center;
gap: 4px;
margin-left: auto;
}
.icon-action {
display: inline-flex;
align-items: center;
justify-content: center;
box-sizing: border-box;
flex: 0 0 auto;
padding: 0;
width: 40px;
height: 40px;
border-radius: 50%;
background: transparent;
color: var(--secondary-text-color);
text-decoration: none;
border: none;
cursor: pointer;
transition: background-color var(--ha-animation-duration-fast, 150ms) ease, color var(--ha-animation-duration-fast, 150ms) ease;
}
.icon-action:hover {
background: color-mix(in srgb, var(--primary-color) 12%, transparent);
color: var(--primary-text-color);
}
.icon-action ha-icon {
--mdc-icon-size: 20px;
display: flex;
align-items: center;
justify-content: center;
width: var(--mdc-icon-size);
height: var(--mdc-icon-size);
}
.hero,
.alert,
.row-platform,
.stops-ahead-other-toggle {
--secondary-text-color: var(--wl-quiet-on-tint);
}
.hero {
display: grid;
grid-template-columns: auto 1fr;
column-gap: var(--ha-space-3, 12px);
--wl-hero-row-gap: 6px;
row-gap: 0;
align-items: center;
}
.hero > .hero-time {
grid-column: 1;
grid-row: 1;
align-self: center;
margin-block: calc(var(--wl-metric-size) / -2);
translate: 0 calc(var(--wl-metric-size) * -0.05);
}
.hero > .hero-entry {
grid-column: 2;
}
.hero > .hero-entry ~ .hero-entry {
margin-top: var(--wl-hero-row-gap);
}
.hero > .hero-detail {
grid-column: 1 / -1;
}
.hero-time {
display: flex;
align-items: baseline;
gap: 4px;
color: var(--wl-accent-text);
}
.hero-min {
font-family: "WL Sans", var(--ha-font-family-body, system-ui), sans-serif;
font-size: var(--wl-metric-size);
font-weight: 700;
font-variant-numeric: tabular-nums;
line-height: 1;
letter-spacing: -0.5px;
}
.hero-unit {
font-size: var(--ha-font-size-m, 1rem);
font-weight: 600;
color: var(--secondary-text-color);
}
.hero-host {
display: flex;
flex-direction: column;
min-width: 0;
padding: var(--ha-space-3, 12px) var(--wl-pad-x);
background: color-mix(in srgb, var(--wl-accent) 12%, transparent);
border-radius: var(--wl-radius-lg);
}
.hero-entry {
display: flex;
align-items: center;
gap: 8px;
min-width: 0;
container: wlhero / inline-size;
}
.hero-label {
display: flex;
flex-wrap: wrap;
align-items: center;
gap: 4px 8px;
flex: 1 1 0;
min-width: 0;
}
.hero-entry.expandable {
cursor: pointer;
user-select: none;
border-radius: 6px;
position: relative;
}
.hero-entry .type-icon {
margin-right: 0;
}
.hero-chevron {
--mdc-icon-size: 18px;
color: var(--secondary-text-color);
margin-left: auto;
flex-shrink: 0;
will-change: transform;
transition: transform
var(--ha-animation-duration-fast, 150ms)
ease;
}
.hero-entry.expanded .hero-chevron {
transform: rotate(180deg);
}
.hero-detail {
display: grid;
grid-template-rows: 0fr;
transition:
grid-template-rows 0.24s ease,
margin-top 0.24s ease;
}
.hero-detail-inner {
overflow: hidden;
min-height: 0;
}
.hero-detail.expanded {
grid-template-rows: 1fr;
margin-top: var(--wl-hero-row-gap);
}
.hero-direction {
font-weight: 500;
color: var(--primary-text-color);
flex: 1 1 auto;
min-width: 0;
white-space: nowrap;
overflow: hidden;
text-overflow: ellipsis;
}
.hero-platform {
font-size: var(--ha-font-size-xs, 10px);
font-weight: 500;
color: var(--primary-text-color);
font-variant-numeric: tabular-nums;
padding: 2px 8px;
border-radius: 999px;
background: color-mix(
in srgb,
var(--primary-text-color) 10%,
transparent
);
}
.hero-timetable {
display: inline-flex;
align-items: center;
gap: 4px;
font-size: var(--ha-font-size-xs, 10px);
font-weight: 500;
color: var(--secondary-text-color);
white-space: nowrap;
padding: 2px 8px;
border-radius: 999px;
background: color-mix(
in srgb,
var(--primary-text-color) 10%,
transparent
);
}
.hero-timetable ha-icon {
--mdc-icon-size: 12px;
display: flex;
}
.hero-a11y,
.hero-a11y-no,
.hero-cooling {
display: inline-flex;
align-items: center;
justify-content: center;
width: 24px;
height: 24px;
border-radius: 50%;
flex-shrink: 0;
forced-color-adjust: none;
color: #fff;
}
.hero-a11y {
background: var(--wl-a11y);
}
.hero-cooling {
background: var(--wl-cooling);
}
.hero-a11y-no {
position: relative;
box-sizing: border-box;
border: 1.5px solid currentColor;
background: var(--wl-strike-ground);
color: var(--wl-warning-text);
forced-color-adjust: auto;
}
.hero-a11y ha-icon,
.hero-a11y-no ha-icon,
.hero-cooling ha-icon {
--mdc-icon-size: 16px;
display: flex;
align-items: center;
justify-content: center;
width: 16px;
height: 16px;
}
.alert-list {
display: flex;
flex-direction: column;
gap: 6px;
}
.alert {
display: flex;
gap: 10px;
align-items: flex-start;
padding: 10px 12px;
border-radius: var(--wl-radius-md);
background: color-mix(in srgb, var(--wl-warning) 12%, transparent);
box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--wl-warning) 22%, transparent);
font-size: 0.85rem;
cursor: pointer;
user-select: none;
forced-color-adjust: none;
}
.alert.no-detail {
cursor: default;
}
.alert > ha-icon {
--mdc-icon-size: 18px;
color: var(--wl-warning);
flex-shrink: 0;
margin-top: 1px;
}
.alert-body {
display: flex;
flex-direction: column;
gap: 4px;
min-width: 0;
flex: 1;
}
.alert-summary {
display: flex;
align-items: center;
flex-wrap: wrap;
gap: 6px 8px;
}
.alert-title {
min-width: 0;
overflow-wrap: anywhere;
font-weight: 600;
color: var(--primary-text-color);
}
.lift-path {
display: inline;
}
.lift-path-sep {
margin: 0 5px;
color: var(--secondary-text-color);
font-weight: 400;
}
.outage-where {
font-weight: 400;
}
.alert-meta.outage-planned {
display: flex;
gap: 4px;
margin-top: 2px;
}
.outage-planned ha-icon {
--mdc-icon-size: 14px;
}
.alert.planned > ha-icon:first-child {
color: var(--secondary-text-color);
}
.lift-reason {
display: flex;
align-items: flex-start;
gap: 6px;
}
.lift-reason span {
min-width: 0;
overflow-wrap: anywhere;
}
.lift-reason ha-icon {
--mdc-icon-size: 16px;
flex-shrink: 0;
margin-top: 1px;
color: var(--wl-accent-text);
}
.alert-lines {
display: inline-flex;
flex-wrap: wrap;
gap: 4px;
}
.alert-line-badge {
display: inline-block;
padding: 1px 6px;
border-radius: 4px;
font-size: 0.78rem;
font-weight: var(--ha-font-weight-bold, 700);
color: #fff;
background: var(--primary-color);
forced-color-adjust: none;
}
.alert-detail {
display: grid;
grid-template-rows: 0fr;
transition: grid-template-rows 0.24s ease;
}
.alert-detail > .alert-detail-inner {
overflow: hidden;
min-height: 0;
display: flex;
flex-direction: column;
gap: 4px;
}
.alert.expanded .alert-detail {
grid-template-rows: 1fr;
}
.alert-desc {
color: var(--secondary-text-color);
line-height: 1.45;
}
.alert-desc p {
margin: 0 0 8px;
}
.alert-desc p:last-child {
margin-bottom: 0;
}
.alert-desc-heading {
margin: 14px 0 6px;
color: var(--primary-text-color);
font-size: 0.78rem;
font-weight: 700;
letter-spacing: 0.06em;
text-transform: uppercase;
line-height: 1.3;
}
.alert-desc-heading:first-child {
margin-top: 0;
}
.alert-facts {
display: grid;
gap: 4px 10px;
margin: 10px 0 0;
padding-top: 8px;
border-top: 1px solid var(--divider-color, rgba(255, 255, 255, 0.12));
}
.alert-fact {
display: grid;
grid-template-columns: auto 1fr;
gap: 4px 10px;
align-items: baseline;
}
.alert-fact dt {
display: inline-flex;
align-items: center;
gap: 4px;
color: var(--secondary-text-color);
font-size: 0.68rem;
font-weight: 700;
letter-spacing: 0.06em;
text-transform: uppercase;
line-height: 1.5;
white-space: nowrap;
}
.alert-fact dt ha-icon {
--mdc-icon-size: 14px;
flex-shrink: 0;
color: var(--wl-accent-text);
}
.alert-fact dd {
margin: 0;
color: var(--primary-text-color);
}
@container wlcard (inline-size < 360px) {
.alert-fact {
grid-template-columns: 1fr;
gap: 0;
}
}
.alert-meta {
display: inline-flex;
flex-wrap: wrap;
align-items: center;
gap: 10px;
color: var(--secondary-text-color);
font-size: 0.78rem;
font-variant-numeric: tabular-nums;
}
.alert-location-chip {
display: inline-flex;
align-items: center;
gap: 3px;
}
.alert-location-chip ha-icon {
--mdc-icon-size: 14px;
color: var(--secondary-text-color);
}
.alert-chevron {
margin-left: auto;
--mdc-icon-size: 20px;
color: var(--secondary-text-color);
transition: transform var(--ha-animation-duration-fast, 150ms) ease;
flex-shrink: 0;
}
.alert.expanded .alert-chevron {
transform: rotate(180deg);
}
@supports (width: round(down, 1px, 1px)) {
:host {
--wl-badge-width: round(
down,
calc(0.85rem * 2.4 + var(--wl-badge-pad-x) * 2),
1px
);
}
}
.dep-list {
list-style: none;
margin: 0;
padding: 0;
display: flex;
flex-direction: column;
--wl-dep-col-gap: var(--ha-space-2, 8px);
--wl-trail-x: calc(var(--stops-ahead-dot-size) / 2);
}
.dep-row {
display: grid;
grid-template-columns: max-content 1fr auto auto auto;
align-items: center;
gap: var(--wl-dep-col-gap);
padding: var(--ha-space-2, 8px) var(--wl-row-pad-left);
border-bottom: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
transition: background-color
var(--ha-animation-duration-fast, 150ms)
ease;
}
.dep-row:last-child {
border-bottom: none;
}
.dep-row:hover {
background: color-mix(
in srgb,
var(--primary-text-color) 4%,
transparent
);
}
.dep-row.expandable {
cursor: pointer;
user-select: none;
position: relative;
border-bottom: none;
}
.row-chevron {
--mdc-icon-size: 18px;
color: var(--secondary-text-color);
flex-shrink: 0;
transition: transform
var(--ha-animation-duration-fast, 150ms)
ease;
}
.dep-row.expanded .row-chevron {
transform: rotate(180deg);
}
.dep-row.expanded::after {
content: "";
position: absolute;
left: calc(var(--wl-trail-x) - var(--stops-ahead-line-width) / 2);
top: 50%;
bottom: 0;
width: var(--stops-ahead-line-width);
background: var(--stops-ahead-line, var(--primary-color));
}
.dep-row.expanded .line-badge {
border-bottom-left-radius: 0;
}
.dep-row-detail {
display: grid;
grid-template-rows: 0fr;
transition: grid-template-rows 0.24s ease;
list-style: none;
border-bottom: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
}
.dep-row-detail:last-child {
border-bottom: none;
}
.dep-row-detail-inner {
overflow: hidden;
min-height: 0;
}
.dep-row-detail.expanded {
grid-template-rows: 1fr;
}
.stops-ahead {
--stops-ahead-line: var(--primary-color);
--stops-ahead-gap: var(--ha-space-2, 8px);
list-style: none;
margin: 0;
padding: var(--stops-ahead-gap) var(--ha-space-2, 8px)
var(--stops-ahead-gap) 0;
position: relative;
display: flex;
flex-direction: column;
gap: var(--stops-ahead-gap);
color: var(--secondary-text-color);
font-size: 0.85rem;
line-height: 1.3;
}
.stops-ahead-stop:not(:first-child)::before,
.dep-row-detail .stops-ahead-stop::before,
.stops-ahead-stop:not(:last-child)::after {
content: "";
position: absolute;
left: calc(var(--stops-ahead-dot-size) / 2 - var(--stops-ahead-line-width) / 2);
width: var(--stops-ahead-line-width);
background: var(--stops-ahead-line);
}
.stops-ahead-stop:not(:first-child)::before,
.dep-row-detail .stops-ahead-stop::before {
top: calc(-1 * var(--stops-ahead-gap));
height: calc(50% + var(--stops-ahead-gap));
}
.stops-ahead-stop:not(:last-child)::after {
top: 50%;
bottom: 0;
}
.dep-row-detail .stops-ahead {
padding-left: calc(var(--wl-trail-x) - var(--stops-ahead-dot-size) / 2);
}
.stops-ahead-stop {
position: relative;
display: flex;
flex-direction: column;
gap: var(--ha-space-1, 4px);
padding-left: calc(
var(--stops-ahead-dot-size) + var(--stops-ahead-name-gap)
);
min-height: var(--stops-ahead-dot-size);
}
.stops-ahead-row {
display: flex;
align-items: center;
gap: var(--ha-space-2, 8px);
min-height: var(--stops-ahead-dot-size);
}
.stops-ahead-row.expandable {
cursor: pointer;
}
.stops-ahead-dot {
position: absolute;
left: 0;
top: 50%;
transform: translateY(-50%);
width: var(--stops-ahead-dot-size);
height: var(--stops-ahead-dot-size);
border-radius: 50%;
background: var(--stops-ahead-line);
z-index: 1;
forced-color-adjust: none;
}
.stops-ahead-time {
flex: 0 0 auto;
inline-size: 5ch;
font-variant-numeric: tabular-nums;
}
.stops-ahead-times {
flex: 0 0 auto;
display: inline-flex;
align-items: baseline;
gap: var(--ha-space-1, 4px);
}
.stops-ahead-time--planned {
text-decoration-thickness: 1.5px;
}
.stops-ahead-time.late {
color: var(--wl-error-text);
font-weight: 600;
}
.stops-ahead-time--pair {
inline-size: calc(10ch + var(--ha-space-1, 4px));
}
@container wlcard (inline-size < 360px) {
.stops-ahead-time--planned {
display: none;
}
.stops-ahead-time--pair {
inline-size: 5ch;
}
}
.sr-only {
position: absolute;
width: 1px;
height: 1px;
overflow: hidden;
clip-path: inset(50%);
white-space: nowrap;
}
.stops-ahead-name {
color: var(--primary-text-color);
flex: 0 1 auto;
min-width: 0;
overflow: hidden;
text-overflow: ellipsis;
white-space: nowrap;
}
.stops-ahead-stop.terminus .stops-ahead-name {
font-weight: 600;
}
.stops-ahead-stop.terminus .stops-ahead-dot {
background: var(--card-background-color, var(--ha-card-background, #fff));
box-shadow: inset 0 0 0 var(--stops-ahead-line-width) var(--stops-ahead-line);
}
.stops-ahead-stop.skipped .stops-ahead-dot {
left: calc(var(--stops-ahead-dot-size) / 2 - 4px);
width: 8px;
height: 20px;
border-radius: 4px;
background: repeating-linear-gradient(
-45deg,
var(--stops-ahead-line) 0 3px,
var(--card-background-color, var(--ha-card-background, #fff)) 3px 6px
);
box-shadow: inset 0 0 0 1.5px var(--stops-ahead-line);
}
.stops-ahead-stop.skipped .stops-ahead-name {
color: var(--secondary-text-color);
}
.stops-ahead-skip {
flex: 0 0 auto;
color: var(--primary-text-color);
font-size: 0.85em;
white-space: nowrap;
}
.stops-ahead-skip--more {
display: inline-flex;
align-items: center;
gap: 3px;
min-height: 24px;
margin: 0;
padding: 0;
border: 0;
background: none;
font: inherit;
font-size: 0.85em;
text-align: start;
cursor: pointer;
}
.stops-ahead-skip--more ha-icon {
--mdc-icon-size: 15px;
flex-shrink: 0;
color: var(--secondary-text-color);
}
.stops-ahead-stop.notice-expanded .stops-ahead-skip--more ha-icon {
color: var(--primary-text-color);
}
.stops-ahead-stop.skipped.notice-expanded .stops-ahead-dot {
top: 1px;
bottom: 1px;
height: auto;
transform: none;
}
.stops-ahead-notice {
margin: 0 0 var(--ha-space-2, 8px);
color: var(--secondary-text-color);
font-size: 0.85em;
line-height: 1.45;
overflow-wrap: anywhere;
}
.stops-ahead-notice p {
margin: 0 0 6px;
}
.stops-ahead-notice-heading {
color: var(--primary-text-color);
font-weight: 600;
}
.stops-ahead-notice-facts {
display: grid;
gap: 6px;
margin: 0;
}
.stops-ahead-notice-facts .alert-fact {
grid-template-columns: 1fr;
gap: 0;
}
@container wlcard (inline-size < 360px) {
.stops-ahead-stop.skipped .stops-ahead-row {
flex-wrap: wrap;
row-gap: 0;
}
.stops-ahead-stop.skipped .stops-ahead-skip {
flex-basis: 100%;
order: 1;
box-sizing: border-box;
}
.stops-ahead-stop.skipped .stops-ahead-time + .stops-ahead-name + .stops-ahead-skip {
padding-inline-start: calc(5ch / 0.85 + var(--ha-space-2, 8px));
}
}
@container wlcard (inline-size < 360px) {
.stops-ahead-row {
flex-wrap: wrap;
row-gap: 2px;
}
.stops-ahead-row > .stops-ahead-metros {
flex-shrink: 1;
min-width: 0;
}
.stops-ahead-stop.timed .stops-ahead-name {
flex: 1 0 50%;
}
.stops-ahead-stop.timed .stops-ahead-metros {
margin-inline-start: auto;
}
.stops-ahead-stop.timed .stops-ahead-metros + .stops-ahead-other-toggle {
margin-left: 0;
}
}
.stops-ahead-metros {
display: inline-flex;
flex-wrap: wrap;
gap: var(--ha-space-1, 4px);
flex-shrink: 0;
}
.stops-ahead-line-chip {
display: inline-block;
padding: 1px 6px;
border-radius: 4px;
font-size: 0.7rem;
font-weight: var(--ha-font-weight-bold, 700);
color: #fff;
background: var(--primary-color);
line-height: 1.4;
forced-color-adjust: none;
}
.stops-ahead-other-toggle {
margin-left: auto;
display: inline-flex;
align-items: center;
gap: 2px;
padding: 1px 4px 1px 6px;
border: 0;
border-radius: 999px;
background: color-mix(
in srgb,
var(--secondary-text-color) 14%,
transparent
);
color: var(--secondary-text-color);
font-size: 0.7rem;
font-weight: var(--ha-font-weight-bold, 700);
cursor: pointer;
flex-shrink: 0;
line-height: 1.4;
}
.stops-ahead-other-toggle ha-icon {
--mdc-icon-size: 14px;
transition: transform
var(--ha-animation-duration-fast, 150ms)
ease;
}
.stops-ahead-stop.transfers-expanded .stops-ahead-other-toggle ha-icon {
transform: rotate(180deg);
}
.stops-ahead-others {
display: flex;
flex-wrap: wrap;
gap: var(--ha-space-1, 4px);
}
.stops-ahead-line-chip--other {
opacity: 0.92;
}
.line-badge {
position: relative;
z-index: 1;
transition: border-radius
var(--ha-animation-duration-fast, 150ms)
ease;
text-align: center;
font-family: "WL Sans", var(--ha-font-family-body, system-ui), sans-serif;
font-weight: 700;
color: #fff;
border-radius: 6px;
padding: 3px var(--wl-badge-pad-x);
min-width: calc(var(--wl-badge-width) - var(--wl-badge-pad-x) * 2);
font-size: 0.85rem;
background: var(--primary-color);
forced-color-adjust: none;
}
.towards {
display: flex;
align-items: baseline;
min-width: 0;
color: var(--primary-text-color);
}
.towards-rows {
display: flex;
flex-wrap: wrap;
align-items: baseline;
column-gap: 6px;
row-gap: 2px;
flex: 1 1 auto;
min-width: 0;
}
.towards-name {
flex: 1 1 auto;
min-width: 0;
white-space: nowrap;
overflow: hidden;
text-overflow: ellipsis;
}
.type-icon {
--mdc-icon-size: 16px;
color: var(--secondary-text-color);
margin-right: 4px;
vertical-align: 1px;
}
.timetable-note {
display: inline-flex;
align-items: center;
gap: 3px;
color: var(--secondary-text-color);
font-size: 0.85rem;
font-weight: 500;
white-space: nowrap;
flex-shrink: 0;
}
.timetable-note ha-icon {
--mdc-icon-size: 14px;
display: flex;
}
.delay {
color: var(--wl-warning-text);
font-size: 0.85rem;
font-weight: 500;
white-space: nowrap;
flex-shrink: 0;
}
.row-end {
display: inline-flex;
align-items: center;
gap: 6px;
}
.row-platform {
font-size: var(--ha-font-size-xs, 10px);
color: var(--secondary-text-color);
font-variant-numeric: tabular-nums;
white-space: nowrap;
padding: 1px 6px;
border-radius: 4px;
background: color-mix(
in srgb,
var(--secondary-text-color) 12%,
transparent
);
}
.row-flags {
display: inline-flex;
align-items: center;
gap: 4px;
color: var(--secondary-text-color);
}
.row-flags ha-icon {
--mdc-icon-size: 16px;
}
.row-flags .disturbance {
color: var(--wl-warning);
}
.row-flags .a11y-no {
position: relative;
display: inline-flex;
color: var(--wl-warning-text);
}
.row-flags .a11y-no::after,
.hero-a11y-no::after {
content: "";
position: absolute;
top: 50%;
left: 50%;
width: 2px;
height: 18px;
margin: -9px 0 0 -1px;
border-radius: 1px;
background: currentColor;
box-shadow: 0 0 0 1px var(--wl-strike-ground);
transform: rotate(-45deg);
}
.countdown {
font-family: "WL Sans", var(--ha-font-family-body, system-ui), sans-serif;
font-variant-numeric: tabular-nums;
font-weight: 700;
min-width: 50px;
text-align: right;
color: var(--secondary-text-color);
white-space: nowrap;
}
.countdown.now   { color: var(--wl-accent-text); }
.countdown.late  { color: var(--wl-error-text); }
.countdown.early { color: var(--wl-rt-text); }
.row-time {
display: flex;
flex-direction: column;
align-items: flex-end;
gap: 2px;
}
.row-time .countdown {
line-height: 1.2;
}
.dep-time {
display: inline-flex;
align-items: baseline;
gap: var(--ha-space-1, 4px);
flex-shrink: 0;
font-variant-numeric: tabular-nums;
white-space: nowrap;
}
.dep-time--row {
font-size: var(--ha-font-size-s, 12px);
line-height: 1.2;
color: var(--secondary-text-color);
}
.dep-time--hero {
font-weight: 600;
color: var(--primary-text-color);
}
.dep-time-planned {
text-decoration-thickness: 1.5px;
}
@container wlhero (inline-size < 22em) {
.dep-time-planned {
display: none;
}
}
.dep-time-clock.late {
color: var(--wl-error-text);
font-weight: 600;
}
.empty {
padding: 18px 0;
color: var(--secondary-text-color);
text-align: center;
font-size: 0.85rem;
}
.empty.stale {
padding: 18px 12px;
display: flex;
flex-direction: column;
gap: 4px;
}
.empty .empty-title {
font-weight: 500;
color: var(--primary-text-color);
}
.empty .empty-detail {
max-width: 34em;
margin: 0 auto;
line-height: 1.4;
}
.empty .empty-meta {
font-size: 0.78rem;
opacity: 0.75;
}
.stale-note {
padding: 4px 0 8px;
color: var(--secondary-text-color);
font-size: 0.78rem;
}
.foot {
display: flex;
align-items: center;
gap: 10px;
padding: 8px 0;
margin-top: calc(-1 * var(--wl-row-gap));
margin-bottom: calc(-1 * var(--wl-pad-y));
border-top: 1px solid var(--divider-color, rgba(0, 0, 0, 0.08));
font-size: 0.7rem;
color: var(--secondary-text-color);
}
.timestamp {
margin-left: auto;
}
.dev-strip {
display: flex;
align-items: center;
gap: 6px;
padding: 6px 10px;
border: 1px dashed var(--secondary-text-color, rgba(0, 0, 0, 0.3));
border-radius: var(--wl-radius-sm);
font-size: 0.7rem;
color: var(--secondary-text-color);
}
.dev-strip-label {
font-weight: 600;
letter-spacing: 0.5px;
text-transform: uppercase;
}
.dev-strip button {
padding: 4px 10px;
border-radius: var(--wl-radius-sm);
border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.2));
background: transparent;
color: var(--primary-text-color);
font-family: inherit;
font-size: 0.78rem;
cursor: pointer;
}
.dev-strip button:hover {
opacity: 0.8;
}
.dev-strip .dev-strip-clear {
margin-left: auto;
color: var(--secondary-text-color);
}
.dev-palette {
display: flex;
flex-direction: column;
gap: 4px;
margin-top: 6px;
padding: 8px;
border: 1px dashed var(--secondary-text-color, rgba(0, 0, 0, 0.3));
border-radius: var(--wl-radius-sm);
overflow-x: auto;
}
.dev-pal-row {
display: grid;
grid-template-columns: 8.5rem 1fr 1fr;
align-items: stretch;
gap: 6px;
min-width: 30rem;
}
.dev-pal-id {
display: flex;
flex-direction: column;
justify-content: center;
gap: 3px;
min-width: 0;
}
.dev-pal-id code {
font-size: 0.62rem;
color: var(--secondary-text-color);
}
.dev-pal-badge {
align-self: flex-start;
padding: 2px 6px;
border-radius: 4px;
font-size: 0.68rem;
font-weight: 700;
color: #fff;
forced-color-adjust: none;
}
.dev-pal-scheme {
display: flex;
align-items: center;
gap: 5px;
padding: 5px 6px;
border-radius: var(--wl-radius-sm);
border: 1px solid rgba(128, 128, 128, 0.35);
}
.dev-pal-scheme-label {
font-size: 0.58rem;
letter-spacing: 0.06em;
text-transform: uppercase;
color: #8a8a8a;
flex-shrink: 0;
}
.dev-pal-chip {
display: flex;
align-items: baseline;
gap: 5px;
padding: 4px 6px;
border-radius: 4px;
min-width: 0;
}
.dev-pal-word {
font-weight: 700;
font-size: 0.85rem;
white-space: nowrap;
}
.dev-pal-ratio {
font-size: 0.62rem;
font-variant-numeric: tabular-nums;
}
.dev-pal-ratio.pass {
color: #4caf50;
}
.dev-pal-ratio.fail {
color: #ff5252;
}
.dev-pal-surface {
font-size: 0.55rem;
color: #8a8a8a;
}
.dev-pal-out {
margin-left: auto;
font-size: 0.6rem;
color: #8a8a8a;
}
.qr-toggle.expanded {
background: color-mix(in srgb, var(--primary-color) 14%, transparent);
color: var(--primary-text-color);
}
.qr-panel {
display: grid;
grid-template-rows: 0fr;
transition: grid-template-rows 0.24s ease;
}
.qr-panel.expanded {
grid-template-rows: 1fr;
}
.qr-panel-inner {
overflow: hidden;
min-height: 0;
}
.qr-panel-body {
display: flex;
flex-direction: column;
align-items: center;
gap: 8px;
padding: 12px 0 4px;
cursor: pointer;
}
.qr-canvas {
padding: 10px;
background: #fff;
border-radius: var(--wl-radius-md);
line-height: 0;
forced-color-adjust: none;
}
.qr-canvas canvas {
display: block;
width: 100%;
max-width: 220px;
height: auto;
}
.qr-panel-hint {
margin: 0;
text-align: center;
font-size: 0.78rem;
color: var(--secondary-text-color);
line-height: 1.4;
max-width: 280px;
}
@container wlcard (inline-size < 360px) {
.tabs {
padding: 0 8px;
}
.tab {
padding: 0 8px;
font-size: 0.8125rem;
}
.delay,
.timetable-note {
white-space: normal;
flex-shrink: 1;
min-width: 0;
}
.dep-row {
grid-template-columns: max-content 1fr auto auto;
row-gap: 2px;
}
.dep-row > .line-badge,
.dep-row > .countdown,
.dep-row > .row-time,
.dep-row > .row-chevron {
grid-row: 1 / span 2;
}
.dep-row > .towards {
grid-column: 2;
grid-row: 1;
}
.dep-row > .row-end,
.dep-row > .towards + span {
grid-column: 2;
grid-row: 2;
justify-self: start;
}
.dep-row > .row-end {
flex-wrap: wrap;
min-width: 0;
}
}
@container wlcard (inline-size < 420px) {
.hero {
display: flex;
flex-direction: column;
align-items: stretch;
}
.hero > .hero-time {
align-self: stretch;
margin-block: 0 var(--wl-hero-row-gap);
}
}
@container wlcard (inline-size > 480px) {
.icon-tile ha-icon {
--mdc-icon-size: 24px;
}
.dep-list {
--wl-trail-x: calc(
var(--wl-row-pad-left) + var(--wl-badge-width) -
var(--stops-ahead-line-width) / 2
);
}
.towards {
margin-left: calc(
var(--stops-ahead-dot-size) / 2 - var(--stops-ahead-line-width) / 2 +
var(--stops-ahead-name-gap) - var(--wl-dep-col-gap)
);
}
.dep-row.expanded .line-badge {
border-bottom-left-radius: 6px;
border-bottom-right-radius: 0;
}
.hero {
--wl-hero-trail-x: calc(var(--stops-ahead-dot-size) / 2);
}
.hero-entry {
padding-left: var(--wl-row-pad-left);
align-self: stretch;
}
.hero-detail .stops-ahead {
padding-left: calc(
var(--wl-hero-trail-x) - var(--stops-ahead-dot-size) / 2
);
}
.hero-detail .stops-ahead-stop::before {
content: "";
position: absolute;
left: calc(
var(--stops-ahead-dot-size) / 2 - var(--stops-ahead-line-width) / 2
);
width: var(--stops-ahead-line-width);
background: var(--stops-ahead-line);
top: calc(-1 * var(--stops-ahead-gap));
height: calc(50% + var(--stops-ahead-gap));
}
.hero-entry.expanded::after {
content: "";
position: absolute;
left: calc(
var(--wl-hero-trail-x) - var(--stops-ahead-line-width) / 2
);
top: 50%;
bottom: calc(-1 * var(--wl-hero-row-gap));
width: var(--stops-ahead-line-width);
background: var(--stops-ahead-line, var(--primary-color));
}
.hero-entry.expanded .line-badge {
border-bottom-left-radius: 0;
}
.hero > .hero-detail {
grid-column: 2;
}
}
.tab:focus-visible,
.alert:focus-visible,
.dep-row.expandable:focus-visible,
.hero-entry.expandable:focus-visible,
.qr-panel-body:focus-visible,
.icon-action:focus-visible,
a:focus-visible,
button:focus-visible {
outline: 2px solid var(--primary-color);
outline-offset: 2px;
border-radius: 6px;
}
.tab:focus-visible,
.qr-panel-body:focus-visible {
outline-offset: -2px;
}
.tab,
.alert,
.dep-row.expandable,
.hero-entry.expandable,
.icon-action,
a,
button {
scroll-margin-block: 4px;
}
.icon-action:focus-visible {
border-radius: 50%;
}
@media (forced-colors: active) {
.tab-scroll {
color: ButtonText;
}
.icon-tile,
.line-badge,
.alert,
.dep-row {
forced-color-adjust: none;
outline: 1px solid CanvasText;
}
}
@keyframes wlRowReveal {
from {
opacity: 0;
transform: translateY(4px);
}
to {
opacity: 1;
transform: none;
}
}
.dep-row,
.hero-host {
animation: wlRowReveal 360ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
animation-delay: calc(min(var(--row-i, 0), 6) * 55ms);
}
@media (prefers-reduced-motion: reduce) {
*,
*::before,
*::after {
animation-duration: 0.01ms !important;
animation-iteration-count: 1 !important;
transition-duration: 0.01ms !important;
scroll-behavior: auto !important;
}
}`,ar=`
@font-face {
  font-family: "WL Sans";
  src: url("/wiener-linien-austria/fonts/wl-sans-regular.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "WL Sans";
  src: url("/wiener-linien-austria/fonts/wl-sans-bold.woff2") format("woff2");
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "WL Sans Condensed";
  src: url("/wiener-linien-austria/fonts/wl-sans-condensed-bold.woff2") format("woff2");
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "WL Mono";
  src: url("/wiener-linien-austria/fonts/wl-mono-regular.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "WL Mono";
  src: url("/wiener-linien-austria/fonts/wl-mono-bold.woff2") format("woff2");
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
`,or=`wl-austria-fonts`;function sr(){if(typeof document>`u`||document.getElementById(or))return;let e=document.createElement(`style`);e.id=or,e.textContent=ar,document.head.appendChild(e)}var cr=`2.8.1`,lr=`wiener_linien_austria`,ur=`#1b1464`,dr=`#fef200`,ei={de:{common:{picker:{picker_modern:`Abfahrten mit Störungen und Aufzugsinfos`,picker_retro:`LED-Anzeige wie in den Wiener-Linien-Stationen`,picker_flap:`Abfahrten als Fallblattanzeige`,picker_route:`Nächste Verbindung von A nach B, mit Puffer beim Umsteigen`},editor:{add_chip:`Chip hinzufügen`,add_icon:`Symbol hinzufügen`,date_format_placeholder:`d.m.Y`,direction_label:`Fahrtrichtung`,direction_not_served:`nicht bedient`,direction_note_one_way:`Rückfahrt deaktiviert: {line} endet hier.`,direction_unavailable:`Keine Abfahrten in dieser Richtung`,entities:`Haltestellen`,entity:`Haltestelle`,header_amenities:`Symbole in diesem Slot`,header_bar_aria:`Stationsanzeige — Seite wählen`,header_chips_and_icons:`Textchips (max. {chips}) und Extra-Symbole (max. {icons})`,header_left:`Linke Seite`,header_pick_side_hint:`Seite antippen, dann unten füllen`,header_right:`Rechte Seite`,header_side_aria:`Seite der Stationsanzeige`,header_slot_empty:`leer`,line_active_aria:`Linie {line} aktiv`,line_inactive_aria:`Linie {line} inaktiv`,lines_empty_means_all:`leer = alle Linien`,lines_label:`Linien an dieser Haltestelle`,lines_selected:`{n} von {total}`,no_lines_hint:`Die Linien erscheinen, sobald diese Haltestelle Abfahrten meldet.`,no_lines_title:`Noch keine Linien verfügbar`,per_line_direction_aria:`Linie {line}: {direction}`,remove_chip_aria:`Chip {chip} entfernen`,remove_icon_aria:`Symbol {icon} entfernen`,remove_stop:`Haltestelle entfernen`,section_board:`Fallblatt-Tafel`,section_departure_row:`Abfahrtszeile`,section_extras:`Extras`,section_extras_hint:`optional`,section_footer:`Fußzeile`,section_header:`Stationsanzeige`,section_header_hint:`Direkt am Balken`,section_led_panel:`LED-Anzeige`,section_station:`Stationsband`,section_walk_time:`Gehzeit zur Haltestelle`,show_clock_short:`Uhr`,show_date_short:`Datum`,show_elevator_short:`Lift`,show_escalator_short:`Rolltreppe`,show_wc_short:`WC`,size_medium:`Mittel`,size_regular:`Standard`,size_small:`Klein`,stop_departures_aria:`Angezeigte Abfahrten an {stop}`,stop_departures_inherit:`Leer = Karteneinstellung ({n}).`,stop_departures_label:`Abfahrten`,stop_departures_less_aria:`Weniger Abfahrten an {stop} anzeigen`,stop_departures_more_aria:`Mehr Abfahrten an {stop} anzeigen`,stop_departures_own:`Nur diese Haltestelle. Karteneinstellung: {n}.`,stop_departures_requires:`Braucht „Abfahrtsliste anzeigen“.`,stop_departures_reset_aria:`Karteneinstellung für {stop} verwenden`,stop_departures_zero:`0 = keine Liste an dieser Haltestelle.`,tab_display:`Anzeige`,tab_stop:`Haltestelle`,tab_stops:`Haltestellen`,tab_tweaks:`Stil`,text_placeholder:`z. B. Name der nächsten Station`,walk_time_aria:`Gehzeit in Minuten für Linie {line} Richtung {towards}`,walk_time_branching_hint:`Gilt für alle Endstationen in dieser Richtung`,walk_time_hint:`Blendet Abfahrten aus, die ohne dich abfahren würden. Leer = kein Filter.`,walk_time_less_aria:`Gehzeit für Linie {line} verringern`,walk_time_more_aria:`Gehzeit für Linie {line} erhöhen`,walk_time_placeholder:`–`,walk_time_unit:`Minuten`}},modern:{betriebsschluss:`Betriebsschluss`,loading:`Abfahrten werden geladen …`,unavailable:`Keine Verbindung zu den Wiener Linien`,unavailable_detail:`Du musst nichts tun. Die Abfahrten erscheinen wieder, sobald die Wiener Linien antworten.`,stale_feed:`Keine aktuellen Daten`,stale_feed_detail:`Die Wiener Linien melden für diese Haltestelle veraltete Abfahrtszeiten. Sobald wieder Echtzeitdaten kommen, füllt sich die Anzeige automatisch.`,stale_feed_since:`Letzte gemeldete Abfahrt: {time}`,stale_feed_partial:`Einzelne Linien melden keine aktuellen Zeiten.`,connection_lost_partial:`Keine Verbindung zu den Wiener Linien seit {time}. Die Zeiten unten sind nicht aktuell.`,min:`Min`,now:`Jetzt`,platform_short_rail:`Gleis`,platform_short_bus:`Steig`,entity_missing:`Entität nicht verfügbar: {entity}`,no_entities_picked:`Keine Haltestelle ausgewählt`,no_entities_available:`Keine Wiener-Linien-Sensoren gefunden`,departures_list:`Kommende Abfahrten`,barrier_free_title:`Barrierefrei zugänglich`,not_barrier_free_title:`Nicht barrierefrei`,cooling_title:`Klimatisiert`,disturbance_title:`Verkehrsbehinderung gemeldet`,stops_ahead_aria_show:`Streckenverlauf für {line} Richtung {towards} anzeigen`,stops_ahead_aria_hide:`Streckenverlauf für {line} Richtung {towards} ausblenden`,stops_ahead_other_show:`{count} weitere Linien bei {stop} anzeigen`,stops_ahead_other_hide:`Weitere Linien bei {stop} ausblenden`,departure_time_title:`Voraussichtliche Abfahrt`,stop_time_title:`Voraussichtliche Ankunft`,stop_time_late:`geplant {time}, {n} min später`,stop_skipped:`Kein Halt`,stop_skipped_until:`Kein Halt bis {date}`,stop_skipped_until_time:`Kein Halt bis {time} Uhr`,stop_notice:`Hinweis der Wiener Linien`,dir_h:`Hinfahrt`,dir_r:`Rückfahrt`,dir_h_short:`H`,dir_r_short:`R`,dir_both:`Beide`,traffic_label:`Störung`,traffic_until:`Bis`,traffic_updated:`aktualisiert`,elevator_until:`Bis`,outage_planned:`Geplant ab {time}`,escalator:`Rolltreppe`,escalator_up:`Rolltreppe aufwärts`,escalator_down:`Rolltreppe abwärts`,escalator_both:`Rolltreppe auf- und abwärts`,open_in_maps:`In Karte öffnen`,qr_open:`QR-Code anzeigen`,qr_dialog_title:`QR-Code für Haltestelle`,qr_dialog_hint:`Mit dem Smartphone scannen — öffnet die Haltestelle in der Karten-App.`,qr_dialog_close:`QR-Code schließen`,delay_singular:`1 Min. verspätet`,delay_plural:`{n} Min. verspätet`,devmode_title:`DEV`,devmode_traffic_btn:`Störung testen`,devmode_elevator_btn:`Aufzug testen`,devmode_escalator_btn:`Rolltreppe testen`,devmode_colors_btn:`Linienfarben`,devmode_clear_btn:`Löschen`,editor:{accessibility_only:`Nur barrierefreie Abfahrten anzeigen`,accessibility_only_requires:`Braucht „Barrierefrei-Symbol anzeigen“.`,colors_empty_hint:`Wähle im ersten Reiter Haltestellen aus — ihre Linien erscheinen dann hier.`,colors_hint:`Optional. Ohne Überschreibung gilt die offizielle Linienfarbe.`,hide_attribution:`Datenquelle ausblenden`,hide_attribution_helper:`Wenn aktiv, wird die CC-BY-Quellenangabe am unteren Rand der Karte ausgeblendet. Die OGD-Lizenz der Wiener Linien verlangt eine sichtbare Quellenangabe, sofern der Hinweis nicht an anderer Stelle im Dashboard erscheint.`,hide_header:`Kopfzeile ausblenden`,hide_header_helper:`Blendet die Zeile mit Haltestellenname, Karten- und QR-Schaltfläche aus. Bei Haltestellen als Reiter wandern die beiden Schaltflächen in die Reiterleiste.`,layout:`Layout mehrerer Haltestellen`,layout_requires:`Wirkt erst ab zwei Haltestellen.`,layout_stacked:`Gestapelt`,layout_stacked_description:`Alle Haltestellen untereinander`,layout_tabs:`Reiter`,layout_tabs_description:`Eine Haltestelle je Reiter`,max_departures:`Anzahl Abfahrten pro Haltestelle`,max_departures_helper:`Standard sind 6. Bei 0 erscheint keine Abfahrtsliste.`,max_departures_helper_overrides:`Für Haltestellen ohne eigene Anzahl. Bei 0 erscheint keine Abfahrtsliste.`,mode_badner:`Badner Bahn`,mode_bus:`Bus`,mode_hidden_aria:`{mode} ist ausgeblendet`,mode_metro:`U-Bahn`,mode_night:`NightLine`,mode_sbahn:`S-Bahn`,mode_shown_aria:`{mode} wird angezeigt`,mode_tram:`Straßenbahn`,pick_color_for_line:`Farbe für Linie {line} wählen`,reset_color:`Auf Standard zurücksetzen`,reset_color_aria:`Linienfarbe {line} auf Standard zurücksetzen`,section_colors:`Linienfarben`,section_disruptions:`Störungen & Verspätungen`,section_layout:`Aufbau`,section_transfers:`Umsteigemöglichkeiten`,show_accessibility:`Barrierefrei-Symbol anzeigen`,show_accessibility_helper:`Rollstuhl bei barrierefreien Fahrzeugen, durchgestrichen bei Fahrzeugen mit Stufen.`,show_cooling:`Klimaanlagen-Symbol anzeigen`,show_cooling_helper:`Zeigt eine Schneeflocke neben Abfahrten mit klimatisiertem Fahrzeug. Wiener Linien melden das pro Fahrzeug — ältere Garnituren liefern die Angabe nicht.`,show_delay:`Verspätungen anzeigen`,show_delay_colors:`Verspätungen farblich hervorheben`,show_delay_colors_helper:`Färbt die Minutenzahl rot, wenn eine Abfahrt verspätet ist, und grün, wenn sie zu früh kommt.`,show_delay_colors_requires:`Braucht „Verspätungen anzeigen“.`,show_departure_time:`Voraussichtliche Abfahrtszeit anzeigen`,show_departure_time_helper:`Zeigt neben der Minutenzahl, wann das Fahrzeug abfahren sollte: bei der großen nächsten Abfahrt und in der Liste. Bei Verspätung steht die Planzeit durchgestrichen davor.`,show_departures:`Abfahrtsliste anzeigen`,show_elevator_info:`Aufzugsausfälle anzeigen`,show_escalator_info:`Rolltreppenausfälle anzeigen`,show_hero_metric:`Nächste Abfahrt groß anzeigen`,show_platform:`Gleis/Steig anzeigen`,show_qr_button:`QR-Code-Schaltfläche anzeigen`,show_stop_times:`Voraussichtliche Ankunftszeiten anzeigen`,show_stop_times_helper:`Zeigt, wann das Fahrzeug jede weitere Station erreichen sollte: Echtzeit-Abfahrt plus Fahrzeit laut Fahrplan. Bei Verspätung steht die Planzeit durchgestrichen davor.`,show_stop_times_requires:`Braucht „Zwischenstationen anzeigen“.`,show_stops_ahead:`Zwischenstationen anzeigen`,show_traffic_info:`Störungen anzeigen`,show_type_icon:`Verkehrsmittel-Symbol anzeigen`,summary_alerts:`Störungen`,summary_all_modes:`Alle Verkehrsmittel`,summary_colors_changed:`{n} angepasst`,summary_colors_official:`Offizielle Farben`,summary_cooling:`Klima`,summary_credit_hidden:`Ohne Quellenangabe`,summary_credit_shown:`Mit Quellenangabe`,summary_delays:`Verspätungen`,summary_delays_colored:`Verspätungen farbig`,summary_departure_one:`1 Abfahrt`,summary_departures:`{n} Abfahrten`,summary_elevators:`Aufzüge`,summary_escalators:`Rolltreppen`,summary_header_off:`Ohne Kopfzeile`,summary_hero:`Große Abfahrt`,summary_no_list:`Ohne Liste`,summary_no_modes:`Keine`,summary_off:`Aus`,summary_platform:`Steig`,summary_row_bare:`Nur Linie, Ziel und Zeit`,summary_some_modes:`{n} von {total}`,summary_step_free:`Barrierefrei`,summary_step_free_only:`Nur barrierefrei`,summary_stop_differs:`1 Haltestelle abweichend`,summary_stops_ahead:`Zwischenstationen`,summary_stops_differ:`{n} Haltestellen abweichend`,summary_type_icon:`Verkehrsmittel`,transfer_modes_hint:`Diese Verkehrsmittel erscheinen als Chips neben den Zwischenstationen.`,transfer_modes_requires:`Braucht „Zwischenstationen anzeigen“.`},timetable_only:`nur Fahrplan`,timetable_title:`Fahrplanzeit, keine Echtzeitdaten`},retro:{editor:{accessibility_only:`Nur barrierefreie Abfahrten anzeigen`,bloom:`Stärkeres LED-Leuchten`,bloom_helper:`Heller Kern und weicher Lichthof um die leuchtende Schrift, so wie eine echte LED-Anzeige leuchtet.`,chips:`Zusätzliche Beschriftungen`,date_format:`Datumsformat`,exit:`Ausgangssymbol`,extra_icons:`Zusätzliche Symbole`,flicker:`LED-Flackern simulieren`,header_exit_accessible:`Stufenloser Ausgang`,header_exit_none:`Kein`,header_exit_regular:`Ausgang`,housing:`LED-Gehäuserahmen anzeigen`,housing_helper:`Dunkler Rahmen um die LED-Anzeige mit dezentem Glas-Reflex obenauf.`,icon_mdi_door_open:`Offene Tür`,icon_mdi_exit_run:`Ausgang (laufende Person)`,icon_mdi_exit_to_app:`Ausgang (Tür)`,icon_mdi_stairs:`Treppe`,line_stripe:`Seitlichen Linienstreifen anzeigen`,line_stripe_helper:`4-Pixel-Balken am linken Rand jeder Zeile in der Linienfarbe.`,message_text:`Nachricht`,message_text_requires:`Braucht „Lauftext anzeigen“.`,message_ticker:`Laufschrift`,message_ticker_helper:`Zeigt alle 5 Minuten eine eigene Nachricht als Laufschrift über die Anzeige.`,platform_side:`Gleis/Steig-Seite`,platform_side_auto:`Automatisch (1 = rechts, 2 = links)`,platform_side_helper:`Standard folgt der Wiener-Linien-Beschilderung (Gleis 2 links, sonst rechts). Manuell überschreibbar.`,platform_side_left:`Immer links`,platform_side_requires:`Braucht „Steig anzeigen“.`,platform_side_right:`Immer rechts`,show_clock:`Uhr-Plakette anzeigen`,show_date:`Datums-Plakette anzeigen`,show_header:`Stationsanzeige anzeigen`,show_header_helper:`Hauptschalter. Einstellungen pro Seite bleiben gespeichert.`,show_line_pill:`Linien-Plakette anzeigen`,show_line_pill_helper:`Liniencode als gefüllte Plakette in der Linienfarbe statt als schlichter Text.`,show_platform:`Steig anzeigen`,show_station_name:`Stationsnamen anzeigen`,show_unit:`Einheit „min“ anzeigen`,show_unit_helper:`Kleines „min“ in Amber-Versalien nach jeder Minutenzahl.`,size:`Größe`,station_bg:`Stationsschild-Hintergrund`,station_bg_black:`Schwarz`,station_bg_default:`Standard`,station_bg_white:`Weiß`,style:`Stil`,style_classic:`Klassisch`,style_pixel:`Punktmatrix`,style_warm:`Warm`,text:`Beschriftung`,wheelchair_race:`Rollstuhl-Rennen (Easter Egg)`},aria_dismiss_message:`Lauftext schließen`,aria_start_race:`Barrierefreiheits-Rennen starten`,at_platform:`Einfahrt`,barrier_free_title:`Barrierefrei zugänglich`,betriebsschluss:`Betriebsschluss`,countdown_minutes:`{n} Minuten`,departures_list:`Kommende Abfahrten`,dir_both:`Beide`,dir_h:`Hinfahrt`,dir_h_short:`H`,dir_r:`Rückfahrt`,dir_r_short:`R`,entity_missing:`Entität nicht verfügbar: {entity}`,gleis:`GLEIS`,header:{icon_exit:`Ausgang`,icon_exit_access:`Stufenloser Ausgang`,icon_wc:`WC`,icon_escalator:`Rolltreppe`,icon_elevator:`Aufzug`,icon_mdi_exit_run:`Ausgang (laufende Person)`,icon_mdi_exit_to_app:`Ausgang (Tür)`,icon_mdi_door_open:`Offene Tür`,icon_mdi_stairs:`Treppe`},no_data:`Keine Abfahrten`,no_data_wrong_direction:`Keine Abfahrten in dieser Richtung`,no_data_wrong_line:`Keine Abfahrten für diese Linie`,loading:`Abfahrten werden geladen …`,no_entity:`Keine Haltestelle ausgewählt`,race_finished:`Barrierefreiheits-Rennen beendet`,race_starting_in:`Rennen startet in {n}`,race_winner_announce:`Rollstuhl {n} gewinnt das Barrierefreiheits-Rennen`,stale_feed:`Keine aktuellen Daten`,steig:`STEIG`,unavailable:`Keine Verbindung`,unit_min:`min`,via_prefix:`ÜBER`,timetable_title:`Fahrplanzeit, keine Echtzeitdaten`},flap:{no_entity:`Keine Haltestelle ausgewählt`,no_data:`Keine Abfahrten`,no_data_wrong_direction:`Keine Abfahrten in dieser Richtung`,no_data_wrong_line:`Keine Abfahrten für diese Linie`,loading:`Abfahrten werden geladen …`,betriebsschluss:`Betriebsschluss`,stale_feed:`Keine aktuellen Daten`,unavailable:`Keine Verbindung`,dir_h:`Hinfahrt`,dir_r:`Rückfahrt`,dir_h_short:`H`,dir_r_short:`R`,gleis:`GLEIS`,steig:`STEIG`,col_line:`LINIE`,col_dest:`RICHTUNG`,col_step_free:`STUFENLOS`,col_cd:`ANKUNFT`,entity_missing:`Entität nicht verfügbar: {entity}`,departures_list:`Kommende Abfahrten`,at_platform:`Einfahrt`,countdown_minutes:`{n} Minuten`,barrier_free_title:`Barrierefrei zugänglich`,not_barrier_free_title:`Nicht barrierefrei`,unit_min:`min`,dir_both:`Beide`,header:{icon_exit:`Ausgang`,icon_exit_access:`Stufenloser Ausgang`,icon_wc:`WC`,icon_escalator:`Rolltreppe`,icon_elevator:`Aufzug`,icon_mdi_exit_run:`Ausgang (laufende Person)`,icon_mdi_exit_to_app:`Ausgang (Tür)`,icon_mdi_door_open:`Offene Tür`,icon_mdi_stairs:`Treppe`},editor:{accessibility_only:`Nur barrierefreie Abfahrten anzeigen`,accessibility_only_requires:`Braucht „Rollstuhl-Plakette anzeigen“.`,chips:`Zusätzliche Beschriftungen`,date_format:`Datumsformat`,exit:`Ausgangssymbol`,extra_icons:`Zusätzliche Symbole`,header_exit_accessible:`Stufenloser Ausgang`,header_exit_none:`Kein`,header_exit_regular:`Ausgang`,hide_attribution:`Datenquelle ausblenden`,hide_attribution_helper:`Wenn aktiv, wird die CC-BY-Quellenangabe am unteren Rand der Karte ausgeblendet. Die OGD-Lizenz der Wiener Linien verlangt eine sichtbare Quellenangabe, sofern der Hinweis nicht an anderer Stelle im Dashboard erscheint.`,housing:`Gehäuserahmen anzeigen`,housing_helper:`Umrahmt die Tafel mit dem Gehäuse inkl. dezenter Innenkante und Schlagschatten. Gehäusefarbe folgt dem HA-Theme (cremefarben im Hellmodus, dunkel im Dunkelmodus). Aus = Tafel sitzt bündig auf dem Dashboard.`,icon_mdi_door_open:`Offene Tür`,icon_mdi_exit_run:`Ausgang (laufende Person)`,icon_mdi_exit_to_app:`Ausgang (Tür)`,icon_mdi_stairs:`Treppe`,max_rows:`Anzahl Zeilen`,max_rows_helper:`Wie viele Abfahrten die Tafel zeigt (1–8). Über alle Haltestellen zusammengeführt, nach Abfahrtszeit sortiert.`,show_accessibility:`Rollstuhl-Plakette anzeigen`,show_accessibility_helper:`Zeigt eine Rollstuhl-Plakette neben barrierefreien Abfahrten.`,show_clock:`Uhr-Plakette anzeigen`,show_date:`Datums-Plakette anzeigen`,show_header:`Stationsanzeige anzeigen`,show_header_helper:`Hauptschalter. Einstellungen pro Seite bleiben gespeichert.`,show_line_column:`Linienspalte anzeigen`,show_line_column_helper:`Zeigt die Spalte mit dem Liniencode. Ausschalten, wenn die Tafel ohnehin nur eine Linie zeigt.`,show_min_unit:`Einheit „min“ anzeigen`,show_min_unit_helper:`Kleines „min“ neben der Minutenzahl, wie auf echten Stationstafeln.`,show_platform:`Gleis/Steig anzeigen`,show_platform_helper:`Fügt jeder Zeile eine eigene Gleis-Plakette zwischen Ziel und Minutenzahl hinzu. Wird nur eingeblendet, wenn mindestens eine sichtbare Zeile einen Gleis-Wert hat.`,show_station_name:`Stationsnamen anzeigen`,show_station_name_helper:`Farbiges Band mit Stationsname und Uhrzeit am oberen Rand der Karte.`,size:`Größe`,station_bg:`Hintergrund Stationsschild`,station_bg_black:`Schwarz`,station_bg_helper:`Standard ist die Farbe der ersten erfassten Linie (z. B. Rot für U1, Orange für U3). Bei mehreren Linien kann eine bestimmte Linie gewählt oder auf Weiß bzw. Schwarz umgestellt werden.`,station_bg_line:`Erste Linie`,station_bg_white:`Weiß`,text:`Beschriftung`},timetable_title:`Fahrplanzeit, keine Echtzeitdaten`},route:{heading_fallback:`Verbindung`,arrival:`Ankunft`,open_in_city_map:`Im Stadtplan öffnen`,find_on_map:`In Karte suchen`,leave_in:`Abfahrt in`,now:`Jetzt`,minutes:`{n} min`,minutes_long:`{n} Minuten`,direct:`Direkt`,changes_one:`1 Umstieg`,changes_many:`{n} Umstiege`,platform_track:`Gleis {p}`,platform_stop:`Steig {p}`,stops_one:`1 Station`,stops_many:`{n} Stationen`,walk:`{n} min Fußweg`,towards:`Richtung {towards}`,late:`{n} min später`,risk_ok:`{n} min Puffer`,risk_tight:`Knapp: {n} min Puffer`,risk_at_risk:`Anschluss gefährdet: {n} min zu wenig`,transfer:`Umstieg`,replan_from_here:`Ab hier suchen`,replan_from_here_label:`Andere Verbindung ab {stop} suchen`,replan_announce:`Suche Verbindungen ab {stop}.`,replan_back:`Zurück zu {stop}`,alternatives:`Weitere Verbindungen ({n})`,disruption:`Störung`,inactive:`Außerhalb des Zeitfensters`,inactive_detail:`Aktualisiert {when}.`,no_trips:`Gerade keine Verbindung`,no_trips_detail:`Der Routenplaner findet nichts. Die nächste Aktualisierung versucht es erneut.`,loading:`Verbindungen werden geladen …`,unavailable:`Routenplaner nicht erreichbar`,unavailable_detail:`Verbindungen erscheinen wieder, sobald er antwortet.`,entity_missing:`Entität nicht verfügbar: {entity}`,trip_summary:`{dep} bis {arr}, {changes}`,updated:`Zuletzt aktualisiert {time}`,adhoc_heading:`Verbindung suchen`,adhoc_legend:`Start und Ziel`,adhoc_from:`Von`,adhoc_to:`Nach`,adhoc_swap:`Start und Ziel tauschen`,adhoc_stops_loading:`Haltestellen werden geladen …`,adhoc_pick:`Wähle Start und Ziel`,adhoc_pick_detail:`Die nächsten Verbindungen erscheinen, sobald beides gewählt ist.`,adhoc_loading:`Suche Verbindungen …`,adhoc_no_trips:`Keine Verbindung gefunden`,adhoc_no_trips_detail:`Der Routenplaner findet für diese Zeit nichts. Wähle eine andere Zeit oder Haltestelle.`,adhoc_stale:`Gerade zu viele Verbindungsabfragen, darum ein etwas älterer Stand.`,adhoc_stale_short:`Etwas älterer Stand`,adhoc_stale_short_at:`Älterer Stand von {time}`,adhoc_paused:`Aktualisierung pausiert`,adhoc_resume:`Wieder aktualisieren`,adhoc_announce:`Abfahrt in {n} Minuten. {summary}`,adhoc_announce_now:`Abfahrt jetzt. {summary}`,adhoc_no_match:`Keine passende Haltestelle. Wähle einen Vorschlag aus der Liste.`,adhoc_show_stops:`Haltestellen anzeigen`,adhoc_no_results:`Keine Haltestelle gefunden`,adhoc_matches:`{n} Treffer`,adhoc_matches_more:`{shown} von {total} Treffern. Tipp weiter, um einzugrenzen.`,adhoc_error_same_stop:`Start und Ziel sind dieselbe Haltestelle`,adhoc_error_same_stop_detail:`Wähle ein anderes Ziel.`,adhoc_error_upstream:`Routenplaner nicht erreichbar`,adhoc_error_retry_detail:`Neuer Versuch in {s}\xA0s.`,adhoc_error_rate_limited:`Gerade zu viele Verbindungsabfragen`,adhoc_error_not_loaded:`Wiener Linien Austria ist nicht geladen`,adhoc_error_not_loaded_detail:`Richte in der Integration eine Haltestelle oder Verbindung ein. Die Karte schaut jede Minute nach.`,adhoc_error_catalogue:`Haltestellenliste nicht verfügbar`,adhoc_error_invalid_stop:`Haltestelle nicht gefunden`,adhoc_error_invalid_stop_detail:`Wähle eine andere Haltestelle.`,adhoc_error_too_close:`Die Haltestellen liegen zu nah beieinander`,adhoc_error_too_close_detail:`Wähle Haltestellen, die weiter auseinander liegen.`,adhoc_error_stop_unknown:`Der Routenplaner kennt diese Haltestelle nicht`,adhoc_error_stop_unknown_detail:`Wähle eine andere Haltestelle.`,adhoc_error_no_timetable:`Für heute ist kein Fahrplan veröffentlicht`,adhoc_error_no_timetable_detail:`Die Karte schaut in ein paar Minuten wieder nach.`,adhoc_error_refused:`Der Routenplaner kann diese Verbindung nicht planen`,adhoc_error_refused_detail:`Wähle andere Haltestellen.`,adhoc_error_unknown:`Verbindungssuche fehlgeschlagen`,not_a_route:`Das ist ein Abfahrtsmonitor, keine Verbindung. Wähle im Editor eine Verbindung.`,when_legend:`Wann`,when_now:`Jetzt`,when_depart:`Abfahrt um`,when_arrive:`Ankunft bis`,when_input:`Datum und Uhrzeit`,page_legend:`Frühere oder spätere Verbindung`,page_earlier:`Früher`,page_later:`Später`,page_requests_left:`Noch\xA0{n}\xA0Abfragen`,page_requests_left_one:`Noch\xA01\xA0Abfrage`,page_wait:`Nächste Abfrage in\xA0{s}\xA0s`,page_every_seconds:`alle {s}\xA0s`,page_every_minute:`pro\xA0Minute`,page_why:`Bis zu {max} Abfragen am Stück, dann eine {every}. So schont die Karte den Routenplaner der Wiener Linien.`,page_why_label:`Mehr zum Limit`,page_refill_in:`+1\xA0in\xA0{s}\xA0s`,planned_departs:`Abfahrt {day}`,planned_arrives:`Ankunft {time}`,day_today:`heute`,day_tomorrow:`morgen`,adhoc_announce_planned:`Abfahrt {day} um {time}. {summary}`,live:`Echtzeit`,every_minutes:`alle {n} min`,then_at:`danach {times}`,access_elevator:`Aufzug`,access_elevator_up:`Aufzug nach oben`,access_elevator_down:`Aufzug nach unten`,access_stairs:`Stiegen`,access_stairs_up:`Stiegen hinauf`,access_stairs_down:`Stiegen hinunter`,access_escalator:`Rolltreppe`,access_escalator_up:`Rolltreppe nach oben`,access_escalator_down:`Rolltreppe nach unten`,access_ramp:`Rampe`,access_ramp_up:`Rampe hinauf`,access_ramp_down:`Rampe hinunter`,lift_out:`außer Betrieb`,lift_out_notice:`Aufzug außer Betrieb: {station}`,escalator_out_notice:`Rolltreppe außer Betrieb: {station}`,low_floor:`Niederflurfahrzeug`,stops_between:`Stationen dazwischen, {line}`,last_connection:`Letzte Verbindung ohne Nachtbus {time}`,planned_late:`geplant {time}, {n} min später`,next_catchable:`Nächster erreichbar: {time}`,editor:{entity:`Verbindung`,entity_helper:`Leer lassen, um Start und Ziel direkt auf der Karte zu wählen. Zur Wahl stehen nur eingerichtete Verbindungen.`,title:`Überschrift`,title_helper:`Leer lassen für „Start → Ziel“.`,alternatives:`Weitere Verbindungen`,alternatives_helper:`Wie viele spätere Verbindungen unter der besten stehen. 0 blendet sie aus.`,replan_from_change:`Ab Umstieg neu suchen`,replan_from_change_helper:`Ein Button an jedem Umstieg sucht, was ab dieser Station weiterfährt. Hilft vor allem, wenn ein Anschluss knapp ist.`,show_map_pins:`Karten-Pins anzeigen`,show_map_pins_helper:`Ein Pin neben jeder Einstiegshaltestelle und neben dem Ziel öffnet die Haltestelle im Stadtplan.`,hide_attribution:`Datenquelle ausblenden`,hide_attribution_helper:`Die OGD-Lizenz der Wiener Linien verlangt eine sichtbare Quellenangabe, sofern sie nicht an anderer Stelle im Dashboard steht.`,no_routes:`Noch keine Verbindung eingerichtet. Start und Ziel lassen sich direkt auf der Karte wählen, oder du richtest eine feste Verbindung ein.`,add_route:`Verbindung einrichten`,from:`Vorauswahl Start`,from_helper:`Gilt, bis jemand auf diesem Gerät eine andere Haltestelle wählt.`,to:`Vorauswahl Ziel`,to_helper:`Gilt, bis jemand auf diesem Gerät eine andere Haltestelle wählt.`,step_free:`Stufenlos`,step_free_helper:`Nur Verbindungen mit Aufzug oder Rampe statt Stiegen und Rolltreppen, und mit Niederflurfahrzeugen.`}}},en:{common:{picker:{picker_modern:`Departures with disruptions and lift status`,picker_retro:`LED display like the ones at Wiener Linien stations`,picker_flap:`Departures on a split-flap board`,picker_route:`Next connection from A to B, with time to spare at each change`},editor:{add_chip:`Add chip`,add_icon:`Add icon`,date_format_placeholder:`d.m.Y`,direction_label:`Direction`,direction_not_served:`not served`,direction_note_one_way:`Return direction disabled: {line} terminates here.`,direction_unavailable:`No departures in this direction`,entities:`Stops`,entity:`Stop`,header_amenities:`Icons in this slot`,header_bar_aria:`Station sign — choose a side`,header_chips_and_icons:`Text chips (max. {chips}) and extra icons (max. {icons})`,header_left:`Left side`,header_pick_side_hint:`Tap a side, then fill it in below`,header_right:`Right side`,header_side_aria:`Station sign side`,header_slot_empty:`empty`,line_active_aria:`Line {line} active`,line_inactive_aria:`Line {line} inactive`,lines_empty_means_all:`empty = all lines`,lines_label:`Lines at this stop`,lines_selected:`{n} of {total}`,no_lines_hint:`Lines appear as soon as this stop reports departures.`,no_lines_title:`No lines yet`,per_line_direction_aria:`Line {line}: {direction}`,remove_chip_aria:`Remove chip {chip}`,remove_icon_aria:`Remove icon {icon}`,remove_stop:`Remove stop`,section_board:`Split-flap board`,section_departure_row:`Departure row`,section_extras:`Extras`,section_extras_hint:`optional`,section_footer:`Footer`,section_header:`Station sign`,section_header_hint:`Edit on the bar`,section_led_panel:`LED panel`,section_station:`Station band`,section_walk_time:`Walking time to the stop`,show_clock_short:`Clock`,show_date_short:`Date`,show_elevator_short:`Elevator`,show_escalator_short:`Escalator`,show_wc_short:`WC`,size_medium:`Medium`,size_regular:`Standard`,size_small:`Small`,stop_departures_aria:`Departures shown at {stop}`,stop_departures_inherit:`Empty = card setting ({n}).`,stop_departures_label:`Departures`,stop_departures_less_aria:`Show fewer departures at {stop}`,stop_departures_more_aria:`Show more departures at {stop}`,stop_departures_own:`This stop only. Card setting: {n}.`,stop_departures_requires:`Requires “Show departure list”.`,stop_departures_reset_aria:`Use card setting at {stop}`,stop_departures_zero:`0 = no list at this stop.`,tab_display:`Display`,tab_stop:`Stop`,tab_stops:`Stops`,tab_tweaks:`Style`,text_placeholder:`e.g. name of the next station`,walk_time_aria:`Walking time in minutes for line {line} towards {towards}`,walk_time_branching_hint:`Applies to every terminus in this direction`,walk_time_hint:`Hides departures that would leave without you. Empty = no filter.`,walk_time_less_aria:`Decrease walking time for line {line}`,walk_time_more_aria:`Increase walking time for line {line}`,walk_time_placeholder:`–`,walk_time_unit:`minutes`}},modern:{betriebsschluss:`End of service`,loading:`Loading departures …`,unavailable:`Can't reach Wiener Linien`,unavailable_detail:`Nothing to do on your side. Departures come back as soon as Wiener Linien answers.`,stale_feed:`No live data`,stale_feed_detail:`Wiener Linien is sending out-of-date departure times for this stop. Departures return automatically once live data resumes.`,stale_feed_since:`Last reported departure: {time}`,stale_feed_partial:`Some lines aren't reporting current times.`,connection_lost_partial:`No connection to Wiener Linien since {time}. The times below aren't current.`,min:`min`,now:`Now`,platform_short_rail:`Track`,platform_short_bus:`Bay`,entity_missing:`Entity not available: {entity}`,no_entities_picked:`No stop selected`,no_entities_available:`No Wiener Linien sensors found`,departures_list:`Upcoming departures`,barrier_free_title:`Step-free access`,not_barrier_free_title:`Step-free access not available`,cooling_title:`Air conditioned`,disturbance_title:`Traffic disruption reported`,stops_ahead_aria_show:`Show stops ahead for {line} towards {towards}`,stops_ahead_aria_hide:`Hide stops ahead for {line} towards {towards}`,stops_ahead_other_show:`Show {count} more lines at {stop}`,stops_ahead_other_hide:`Hide other lines at {stop}`,departure_time_title:`Estimated departure`,stop_time_title:`Estimated arrival`,stop_time_late:`scheduled {time}, {n} min late`,stop_skipped:`No stop`,stop_skipped_until:`No stop until {date}`,stop_skipped_until_time:`No stop until {time}`,stop_notice:`Wiener Linien notice`,dir_h:`Outbound`,dir_r:`Return`,dir_h_short:`H`,dir_r_short:`R`,dir_both:`Both`,traffic_label:`Disruption`,traffic_until:`Until`,traffic_updated:`updated`,elevator_until:`Until`,outage_planned:`Planned from {time}`,escalator:`Escalator`,escalator_up:`Escalator going up`,escalator_down:`Escalator going down`,escalator_both:`Escalator, up and down`,open_in_maps:`Open in maps`,qr_open:`Show QR code`,qr_dialog_title:`QR code for stop`,qr_dialog_hint:`Scan with your phone — opens the stop in your maps app.`,qr_dialog_close:`Close QR code`,delay_singular:`1 min. late`,delay_plural:`{n} min. late`,devmode_title:`DEV`,devmode_traffic_btn:`Test disruption`,devmode_elevator_btn:`Test elevator`,devmode_escalator_btn:`Test escalator`,devmode_colors_btn:`Line colours`,devmode_clear_btn:`Clear`,editor:{accessibility_only:`Only show step-free departures`,accessibility_only_requires:`Requires “Show step-free icon”.`,colors_empty_hint:`Pick stops on the Stops tab — their lines will show up here.`,colors_hint:`Optional. Without an override the official line colour applies.`,hide_attribution:`Hide data source`,hide_attribution_helper:`When on, the CC-BY credit at the bottom of the card is hidden. The Wiener Linien Open Government Data licence requires visible attribution unless you keep the credit elsewhere on the dashboard.`,hide_header:`Hide header`,hide_header_helper:`Hides the row with the stop name and the map and QR-code buttons. With stops as tabs, the two buttons move to the tab strip.`,layout:`Multi-stop layout`,layout_requires:`Only takes effect with two or more stops.`,layout_stacked:`Stacked`,layout_stacked_description:`Every stop, one below the other`,layout_tabs:`Tabs`,layout_tabs_description:`One stop per tab`,max_departures:`Departures per stop`,max_departures_helper:`6 by default. At 0 no departure list is shown.`,max_departures_helper_overrides:`For stops without their own number. At 0 no departure list is shown.`,mode_badner:`Badner Bahn`,mode_bus:`Bus`,mode_hidden_aria:`{mode} hidden`,mode_metro:`Metro`,mode_night:`NightLine`,mode_sbahn:`S-Bahn`,mode_shown_aria:`{mode} shown`,mode_tram:`Tram`,pick_color_for_line:`Pick colour for line {line}`,reset_color:`Reset to default`,reset_color_aria:`Reset line colour {line} to default`,section_colors:`Line colours`,section_disruptions:`Disruptions & delays`,section_layout:`Layout`,section_transfers:`Transfer options`,show_accessibility:`Show step-free icon`,show_accessibility_helper:`A wheelchair on step-free vehicles, struck through on vehicles with steps.`,show_cooling:`Show air-conditioning icon`,show_cooling_helper:`Shows a snowflake beside departures with an air-conditioned vehicle. Wiener Linien report this per vehicle — older trains and trams don't send it.`,show_delay:`Show delays`,show_delay_colors:`Colour-code delays`,show_delay_colors_helper:`Turns the countdown number red when a departure runs late and green when it runs early.`,show_delay_colors_requires:`Requires “Show delays”.`,show_departure_time:`Show estimated departure time`,show_departure_time_helper:`Shows when the vehicle should leave, next to the countdown: in the large next departure and in the list. A late departure shows the scheduled time struck through.`,show_departures:`Show departure list`,show_elevator_info:`Show elevator outages`,show_escalator_info:`Show escalator outages`,show_hero_metric:`Show next departure large`,show_platform:`Show platform / track`,show_qr_button:`Show QR-code button`,show_stop_times:`Show estimated arrival times`,show_stop_times_helper:`Shows when the vehicle should reach each stop ahead: its live departure plus the scheduled travel time. A late departure shows the scheduled time struck through.`,show_stop_times_requires:`Requires “Show intermediate stops”.`,show_stops_ahead:`Show intermediate stops`,show_traffic_info:`Show disruption alerts`,show_type_icon:`Show vehicle-type icon`,summary_alerts:`Alerts`,summary_all_modes:`All modes`,summary_colors_changed:`{n} changed`,summary_colors_official:`Official colours`,summary_cooling:`Air-con`,summary_credit_hidden:`No credit`,summary_credit_shown:`Credit shown`,summary_delays:`Delays`,summary_delays_colored:`Delays in colour`,summary_departure_one:`1 departure`,summary_departures:`{n} departures`,summary_elevators:`Elevators`,summary_escalators:`Escalators`,summary_header_off:`No header`,summary_hero:`Large departure`,summary_no_list:`No list`,summary_no_modes:`None`,summary_off:`Off`,summary_platform:`Platform`,summary_row_bare:`Line, destination and time only`,summary_some_modes:`{n} of {total}`,summary_step_free:`Step-free`,summary_step_free_only:`Step-free only`,summary_stop_differs:`1 stop differs`,summary_stops_ahead:`Stops ahead`,summary_stops_differ:`{n} stops differ`,summary_type_icon:`Vehicle type`,transfer_modes_hint:`These modes appear as chips beside each intermediate stop.`,transfer_modes_requires:`Requires “Show intermediate stops”.`},timetable_only:`Timetable only`,timetable_title:`Scheduled time, no live data`},retro:{editor:{accessibility_only:`Only show step-free departures`,bloom:`Stronger LED glow`,bloom_helper:`A bright core and a soft halo around the lit text, the way a real LED sign glows.`,chips:`Extra labels`,date_format:`Date format`,exit:`Exit icon`,extra_icons:`Extra icons`,flicker:`Simulate LED flicker`,header_exit_accessible:`Step-free exit`,header_exit_none:`None`,header_exit_regular:`Exit`,housing:`Show LED cabinet frame`,housing_helper:`Dark bezel around the LED panel with a subtle glass reflection on top.`,icon_mdi_door_open:`Open door`,icon_mdi_exit_run:`Exit (running person)`,icon_mdi_exit_to_app:`Exit (door)`,icon_mdi_stairs:`Stairs`,line_stripe:`Show line stripe`,line_stripe_helper:`A 4 px coloured bar at the left edge of each row, matched to the line.`,message_text:`Message`,message_text_requires:`Requires “Show ticker”.`,message_ticker:`Scrolling message`,message_ticker_helper:`Runs a custom message across the display every 5 minutes.`,platform_side:`Platform side`,platform_side_auto:`Auto (1 = right, 2 = left)`,platform_side_helper:`Default follows Wiener Linien signage (platform 2 on the left, otherwise right). Override manually if needed.`,platform_side_left:`Always left`,platform_side_requires:`Requires “Show platform”.`,platform_side_right:`Always right`,show_clock:`Show clock chip`,show_date:`Show date chip`,show_header:`Show station sign`,show_header_helper:`Master switch. Per-side settings are kept.`,show_line_pill:`Show line badge`,show_line_pill_helper:`Renders the line code as a filled badge in the line colour rather than plain text.`,show_platform:`Show platform`,show_station_name:`Show station name`,show_unit:`Show the “min” unit`,show_unit_helper:`Trail each countdown number with a small amber "min" caption.`,size:`Size`,station_bg:`Station-name background`,station_bg_black:`Black`,station_bg_default:`Default`,station_bg_white:`White`,style:`Style`,style_classic:`Classic`,style_pixel:`Dot matrix`,style_warm:`Warm`,text:`Sign text`,wheelchair_race:`Wheelchair race (easter egg)`},aria_dismiss_message:`Dismiss scrolling message`,aria_start_race:`Start accessibility race`,at_platform:`Arriving`,barrier_free_title:`Step-free access`,betriebsschluss:`End of service`,countdown_minutes:`{n} minutes`,departures_list:`Upcoming departures`,dir_both:`Both`,dir_h:`Outbound`,dir_h_short:`H`,dir_r:`Return`,dir_r_short:`R`,entity_missing:`Entity not available: {entity}`,gleis:`PLATF.`,header:{icon_exit:`Exit`,icon_exit_access:`Step-free exit`,icon_wc:`Toilet`,icon_escalator:`Escalator`,icon_elevator:`Elevator`,icon_mdi_exit_run:`Exit (running person)`,icon_mdi_exit_to_app:`Exit (door)`,icon_mdi_door_open:`Open door`,icon_mdi_stairs:`Stairs`},no_data:`No departures`,no_data_wrong_direction:`No departures in this direction`,no_data_wrong_line:`No departures for this line`,loading:`Loading departures …`,no_entity:`No stop selected`,race_finished:`Accessibility race finished`,race_starting_in:`Race starting in {n}`,race_winner_announce:`Wheelchair {n} wins the accessibility race`,stale_feed:`No live data`,steig:`BAY`,unavailable:`No connection`,unit_min:`min`,via_prefix:`VIA`,timetable_title:`Scheduled time, no live data`},flap:{no_entity:`No stop selected`,no_data:`No departures`,no_data_wrong_direction:`No departures in this direction`,no_data_wrong_line:`No departures for this line`,loading:`Loading departures …`,betriebsschluss:`End of service`,stale_feed:`No live data`,unavailable:`No connection`,dir_h:`Outbound`,dir_r:`Return`,dir_h_short:`H`,dir_r_short:`R`,gleis:`PLATF.`,steig:`BAY`,col_line:`LINE`,col_dest:`DIRECTION`,col_step_free:`STEP-FREE`,col_cd:`ARRIVAL`,entity_missing:`Entity not available: {entity}`,departures_list:`Upcoming departures`,at_platform:`Arriving`,countdown_minutes:`{n} minutes`,barrier_free_title:`Step-free access`,not_barrier_free_title:`Step-free access not available`,unit_min:`min`,dir_both:`Both`,header:{icon_exit:`Exit`,icon_exit_access:`Step-free exit`,icon_wc:`Toilet`,icon_escalator:`Escalator`,icon_elevator:`Elevator`,icon_mdi_exit_run:`Exit (running person)`,icon_mdi_exit_to_app:`Exit (door)`,icon_mdi_door_open:`Open door`,icon_mdi_stairs:`Stairs`},editor:{accessibility_only:`Only show step-free departures`,accessibility_only_requires:`Requires “Show wheelchair badge”.`,chips:`Extra labels`,date_format:`Date format`,exit:`Exit icon`,extra_icons:`Extra icons`,header_exit_accessible:`Step-free exit`,header_exit_none:`None`,header_exit_regular:`Exit`,hide_attribution:`Hide data source`,hide_attribution_helper:`When on, the CC-BY credit at the bottom of the card is hidden. The Wiener Linien Open Government Data licence requires visible attribution unless you keep the credit elsewhere on the dashboard.`,housing:`Show cabinet frame`,housing_helper:`Wraps the board in the cabinet with a soft inset bevel and drop shadow. Cabinet colour follows your HA theme (cream on light, dark on dark). When off, the board sits flush against the dashboard.`,icon_mdi_door_open:`Open door`,icon_mdi_exit_run:`Exit (running person)`,icon_mdi_exit_to_app:`Exit (door)`,icon_mdi_stairs:`Stairs`,max_rows:`Number of rows`,max_rows_helper:`How many departures to show on the board (1–8). Merged across all stops, sorted by countdown.`,show_accessibility:`Show step-free tile`,show_accessibility_helper:`Add a wheelchair pictogram tile next to step-free departures.`,show_clock:`Show clock chip`,show_date:`Show date chip`,show_header:`Show station sign`,show_header_helper:`Master switch. Per-side settings are kept.`,show_line_column:`Show line column`,show_line_column_helper:`Shows the column carrying the line code. Turn it off when the board only ever shows one line.`,show_min_unit:`Show "min" caption`,show_min_unit_helper:`Small label next to the countdown number, like real station boards.`,show_platform:`Show platform / track`,show_platform_helper:`Adds a per-row platform tile between the destination and the countdown. Only shown when at least one visible row has a platform value.`,show_station_name:`Show station name`,show_station_name_helper:`Coloured band with the station name and current time at the top of the card.`,size:`Size`,station_bg:`Station-name background`,station_bg_black:`Black`,station_bg_helper:`Default is the colour of the first tracked line (e.g. red for U1, orange for U3). On multi-line boards you can pick a specific line, or override with solid white or black.`,station_bg_line:`First line`,station_bg_white:`White`,text:`Sign text`},timetable_title:`Scheduled time, no live data`},route:{heading_fallback:`Route`,arrival:`Arrival`,open_in_city_map:`Open in city map`,find_on_map:`Find on map`,leave_in:`Leave in`,now:`Now`,minutes:`{n} min`,minutes_long:`{n} minutes`,direct:`Direct`,changes_one:`1 change`,changes_many:`{n} changes`,platform_track:`Platform {p}`,platform_stop:`Stop {p}`,stops_one:`1 stop`,stops_many:`{n} stops`,walk:`{n} min walk`,towards:`towards {towards}`,late:`{n} min late`,risk_ok:`{n} min to spare`,risk_tight:`Tight: {n} min to spare`,risk_at_risk:`Connection at risk: {n} min short`,transfer:`Change`,replan_from_here:`Search from here`,replan_from_here_label:`Find another connection from {stop}`,replan_announce:`Searching for connections from {stop}.`,replan_back:`Back to {stop}`,alternatives:`More connections ({n})`,disruption:`Disruption`,inactive:`Outside the refresh window`,inactive_detail:`Updates {when}.`,no_trips:`No connection right now`,no_trips_detail:`The trip planner found nothing. The next update tries again.`,loading:`Loading connections …`,unavailable:`Can't reach the trip planner`,unavailable_detail:`Connections come back as soon as it answers.`,entity_missing:`Entity not available: {entity}`,trip_summary:`{dep} to {arr}, {changes}`,updated:`Last updated {time}`,adhoc_heading:`Plan a trip`,adhoc_legend:`Origin and destination`,adhoc_from:`From`,adhoc_to:`To`,adhoc_swap:`Swap origin and destination`,adhoc_stops_loading:`Loading stops …`,adhoc_pick:`Pick an origin and a destination`,adhoc_pick_detail:`The next connections show up once both are set.`,adhoc_loading:`Finding connections …`,adhoc_no_trips:`No connection found`,adhoc_no_trips_detail:`The trip planner finds nothing for this time. Pick another time or stop.`,adhoc_stale:`Too many route requests right now, so this is a slightly older plan.`,adhoc_stale_short:`A slightly older plan`,adhoc_stale_short_at:`Older plan from {time}`,adhoc_paused:`Updates paused`,adhoc_resume:`Resume updates`,adhoc_announce:`Leave in {n} minutes. {summary}`,adhoc_announce_now:`Leave now. {summary}`,adhoc_no_match:`No matching stop. Pick a suggestion from the list.`,adhoc_show_stops:`Show stops`,adhoc_no_results:`No stop found`,adhoc_matches:`Matches: {n}`,adhoc_matches_more:`Showing {shown} of {total}. Keep typing to narrow it down.`,adhoc_error_same_stop:`Origin and destination are the same stop`,adhoc_error_same_stop_detail:`Pick a different destination.`,adhoc_error_upstream:`Can't reach the trip planner`,adhoc_error_retry_detail:`Trying again in {s}\xA0s.`,adhoc_error_rate_limited:`Too many route requests right now`,adhoc_error_not_loaded:`Wiener Linien Austria isn't loaded`,adhoc_error_not_loaded_detail:`Set up a stop or a route in the integration. The card checks again every minute.`,adhoc_error_catalogue:`Stop list unavailable`,adhoc_error_invalid_stop:`Stop not found`,adhoc_error_invalid_stop_detail:`Pick another stop.`,adhoc_error_too_close:`These stops are too close together`,adhoc_error_too_close_detail:`Pick stops further apart.`,adhoc_error_stop_unknown:`The trip planner doesn't know this stop`,adhoc_error_stop_unknown_detail:`Pick a different stop.`,adhoc_error_no_timetable:`No timetable published for today`,adhoc_error_no_timetable_detail:`The card checks again in a few minutes.`,adhoc_error_refused:`The trip planner can't plan this trip`,adhoc_error_refused_detail:`Pick different stops.`,adhoc_error_unknown:`Trip search failed`,not_a_route:`This is a departure board, not a route. Pick a route in the editor.`,when_legend:`When`,when_now:`Now`,when_depart:`Depart at`,when_arrive:`Arrive by`,when_input:`Date and time`,page_legend:`Earlier or later connection`,page_earlier:`Earlier`,page_later:`Later`,page_requests_left:`{n}\xA0requests\xA0left`,page_requests_left_one:`1\xA0request\xA0left`,page_wait:`Next request in\xA0{s}\xA0s`,page_every_seconds:`every {s}\xA0s`,page_every_minute:`a\xA0minute`,page_why:`Up to {max} requests in a row, then one {every}, so the card goes easy on the Wiener Linien trip planner.`,page_why_label:`About the limit`,page_refill_in:`+1\xA0in\xA0{s}\xA0s`,planned_departs:`Leave {day}`,planned_arrives:`Arrive {time}`,day_today:`today`,day_tomorrow:`tomorrow`,adhoc_announce_planned:`Leave {day} at {time}. {summary}`,live:`Live`,every_minutes:`every {n} min`,then_at:`then {times}`,access_elevator:`Lift`,access_elevator_up:`Lift up`,access_elevator_down:`Lift down`,access_stairs:`Stairs`,access_stairs_up:`Stairs up`,access_stairs_down:`Stairs down`,access_escalator:`Escalator`,access_escalator_up:`Escalator up`,access_escalator_down:`Escalator down`,access_ramp:`Ramp`,access_ramp_up:`Ramp up`,access_ramp_down:`Ramp down`,lift_out:`out of service`,lift_out_notice:`Lift out of service: {station}`,escalator_out_notice:`Escalator out of service: {station}`,low_floor:`Low-floor vehicle`,stops_between:`Stops in between, {line}`,last_connection:`Last connection without night bus {time}`,planned_late:`scheduled {time}, {n} min late`,next_catchable:`Next you can catch: {time}`,editor:{entity:`Route`,entity_helper:`Leave empty to pick origin and destination right on the card. Only routes you've set up are listed.`,title:`Heading`,title_helper:`Leave empty for “Start → Destination”.`,alternatives:`More connections`,alternatives_helper:`How many later connections to list under the best one. 0 hides them.`,replan_from_change:`Search again from a change`,replan_from_change_helper:`A button at each change looks up what else goes onward from that stop. Most useful when a connection is tight.`,show_map_pins:`Show map pins`,show_map_pins_helper:`A pin beside each boarding stop and the destination opens that stop on the city map.`,hide_attribution:`Hide data source`,hide_attribution_helper:`The Wiener Linien OGD licence requires a visible credit unless it appears elsewhere on the dashboard.`,no_routes:`No route set up yet. You can pick origin and destination right on the card, or set up a fixed route.`,add_route:`Set up a route`,from:`Preselected origin`,from_helper:`Applies until someone picks another stop on this device.`,to:`Preselected destination`,to_helper:`Applies until someone picks another stop on this device.`,step_free:`Step-free`,step_free_helper:`Only connections with lifts or ramps instead of stairs and escalators, and with low-floor vehicles.`}}}},ti=ei.de??{};function ni(e,t){let n=function(e,t){return e.split(`.`).reduce((e,t)=>{if(e&&typeof e==`object`&&t in e)return e[t]},t)}(e,t);return typeof n==`string`?n:void 0}function ri(e,t,n){let r=ni(e,ei[((t.configLanguage||t.hassLanguage||`de`).split(/[-_]/)[0]??`de`)===`en`?`en`:`de`]??ti);if(r===void 0&&(r=ni(e,ti)),r===void 0)return e;if(n)for(let[e,t]of Object.entries(n))r=r.replace(`{${e}}`,String(t));return r}var ii=`rz-version-banner-r3`,ai={en:{update:(e,t)=>`${e} ${t} is installed. Reload the page to finish the update.`,reload:`Reload`,reloading:`Reloading…`,stuck:`The old card is still in the cache. Clear the site data for Home Assistant in your browser, or reset the frontend cache in the app settings.`,hide:`Hide`},de:{update:(e,t)=>`${e} ${t} ist installiert. Lade die Seite neu, um das Update abzuschließen.`,reload:`Neu laden`,reloading:`Wird neu geladen…`,stuck:`Die alte Karte liegt noch im Cache. Lösche im Browser die Websitedaten für Home Assistant oder setze in den App-Einstellungen den Frontend-Cache zurück.`,hide:`Ausblenden`}},oi=`M21,10.12H14.22L16.96,7.3C14.23,4.6 9.81,4.5 7.08,7.2C4.35,9.91 4.35,14.28 7.08,17C9.81,19.7 14.23,19.7 16.96,17C18.32,15.65 19,14.08 19,12.1H21C21,14.08 20.12,16.65 18.36,18.39C14.85,21.87 9.15,21.87 5.64,18.39C2.14,14.92 2.11,9.28 5.62,5.81C9.13,2.34 14.76,2.34 18.27,5.81L21,3V10.12M12.5,8V12.25L16,14.33L15.28,15.54L11,13V8H12.5Z`,si=`M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z`,ci=/* @__PURE__ */ new Set,li=/* @__PURE__ */ new WeakMap,ui=/* @__PURE__ */ new WeakMap,di=/* @__PURE__ */ new WeakMap,ea=/* @__PURE__ */ new WeakMap,ta=/* @__PURE__ */ new WeakSet,na=/* @__PURE__ */ new Set,ra=/* @__PURE__ */ new Set,ia=/* @__PURE__ */ new Set,aa={},oa=`rz-version-banner:`,sa=5e3,ca=6e4,la=13;function ua(e){for(let t of ci)t(e)}function da(e,t){let n=e.get(t);return n||(n=/* @__PURE__ */ new Map,e.set(t,n)),n}async function eo(e,t,n){let r=e.callWS;if(typeof r!=`function`)return null;let i=t=>r.call(e,{type:t});try{let r=(await i(t))?.version;if(typeof r!=`string`||r===``)return null;let a=(n?e.config:await i(`get_config`))?.state;return typeof a==`string`&&a!==`RUNNING`?void 0:r}catch{}}function to(e,t,n){let r=da(ui,t),i=ea.get(t)??0;if(r.get(n)===i||li.get(t)?.has(n))return;r.set(n,i);let a=di.get(t)?.get(n)??0;eo(e,n,i===0&&a===0).then(e=>{(ea.get(t)??0)===i&&(e===void 0?da(di,t).set(n,a+1):da(li,t).set(n,e),e===void 0&&a<la?setTimeout(()=>{r.get(n)===i&&(r.delete(n),ua({kind:`retry`,key:t,type:n}))},Math.min(sa*2**a,ca)):r.delete(n),ua({kind:`answer`,key:t,type:n}))})}function no(e){if(ta.has(e))return;ta.add(e);let t=e.addEventListener;typeof t==`function`&&t.call(e,`ready`,()=>{ea.set(e,(ea.get(e)??0)+1),li.get(e)?.clear(),di.get(e)?.clear(),ua({kind:`reconnect`,key:e})})}function ro(e,t){try{return window.sessionStorage.getItem(`${oa}${e}:${t}`)===`1`}catch{return!1}}function io(e,t){try{window.sessionStorage.setItem(`${oa}${e}:${t}`,`1`)}catch{}}function ao(e){try{let t=window.sessionStorage;for(let n=t.length-1;n>=0;--n){let r=t.key(n);r?.startsWith(oa)&&r.includes(`:${e}@`)&&t.removeItem(r)}}catch{}}async function oo(){let e=(async()=>{let e=globalThis.caches;if(!e)return;let t=await e.keys();await Promise.all(t.map(t=>e.delete(t)))})().catch(()=>void 0);await Promise.race([e,new Promise(e=>setTimeout(e,2e3))]),window.location.reload()}function so(e,t){return e.localeCompare(t,`en`,{numeric:!0})>0}function co(e){return(e?.locale?.language??e?.language??``).toLowerCase().startsWith(`de`)?`de`:`en`}var lo=class extends I{static{this.properties={domain:{attribute:!1},version:{attribute:!1},name:{attribute:!1},_answer:{state:!0},_busy:{state:!0},_lang:{state:!0}}}constructor(){super(),this._type=``,this._stage=null,this._id=``,this._speaks=``,this._onSignal=e=>{e.kind===`hide`?e.type===this._type&&this.requestUpdate():e.key===this._key&&(e.kind===`reconnect`?this._hass&&to(this._hass,e.key,this._type):e.type===this._type&&(e.kind===`retry`?this._hass&&to(this._hass,e.key,this._type):this._answer=li.get(e.key)?.get(e.type)??null))},this._onReload=()=>{!this._busy&&this._id&&(this._busy=!0,ra.add(this._id),io(`reload`,this._id),oo())},this._onHide=()=>{this._id&&(ia.add(this._id),io(`hide`,this._id),ua({kind:`hide`,type:this._type}))},this.domain=``,this.version=``,this.name=``,this._answer=null,this._busy=!1,this._lang=`en`}get hass(){return this._hass}set hass(e){this._hass=e;let t=co(e);t!==this._lang&&(this._lang=t),this._sync()}connectedCallback(){super.connectedCallback(),ci.add(this._onSignal),this._sync()}disconnectedCallback(){super.disconnectedCallback(),ci.delete(this._onSignal),this._key=void 0}_sync(){let e=this._hass;if(!e||!this.domain||!this.isConnected)return;let t=e.connection,n=typeof t==`object`&&t?t:aa,r=`${this.domain}/card_version`;if(n===this._key&&r===this._type)return;this._key=n,this._type=r,no(n);let i=li.get(n)?.get(r);i===void 0?to(e,n,r):this._answer=i}willUpdate(e){e.has(`domain`)&&this._sync();let t=this._answer;e.has(`_answer`)&&t===this.version&&ao(this._type),this._stage=this._computeStage(),this._id=this._stage&&t?`${this._type}@${t}`:``;let n=`${this._id}:${this._stage??``}`;this._id&&this._speaks!==n&&!na.has(n)&&(na.add(n),this._speaks=n),this.hidden=this._stage===null}_computeStage(){let e=this._answer;if(!e||!this._type||!so(e,this.version))return null;let t=`${this._type}@${e}`;return ia.has(t)||ro(`hide`,t)?null:!ra.has(t)&&ro(`reload`,t)?`stuck`:`update`}render(){let e=this._answer;if(!this._stage||!e)return N;let t=ai[this._lang],n=this._stage===`stuck`,r=t.reload;n?r=t.hide:this._busy&&(r=t.reloading);let i=this._speaks===`${this._id}:${this._stage}`?`alert`:N;return j`<div class=${n?`banner stuck`:`banner`} lang=${this._lang}>
      <div class="body">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d=${n?si:oi}></path>
        </svg>
        <p class="message" role=${i}>${n?t.stuck:t.update(this.name,e)}</p>
      </div>
      <button
        class="action"
        type="button"
        aria-disabled=${this._busy?`true`:N}
        @click=${n?this._onHide:this._onReload}
      >${r}</button>
    </div>`}static{this.styles=o`:host {
display: block;
container: rz-version-banner / inline-size;
}
:host([hidden]) {
display: none;
}
.banner {
--rz-vb-tint: color-mix(in srgb, var(--warning-color, #ffa600) 14%, transparent);
--rz-vb-mark: color-mix(
in srgb,
var(--warning-color, #ffa600) 50%,
var(--primary-text-color, #212121)
);
display: grid;
grid-template-columns: var(--rz-vb-columns, minmax(0, 1fr) auto);
align-items: center;
gap: var(--ha-space-2, 8px) var(--ha-space-3, 12px);
margin: var(--rz-vb-margin, var(--ha-space-2, 8px));
padding: var(--rz-vb-padding, var(--ha-space-2, 8px) var(--ha-space-2, 8px) var(--ha-space-2, 8px) var(--ha-space-3, 12px));
border: 1px solid transparent;
border-radius: max(4px, calc(var(--ha-card-border-radius, 12px) - var(--ha-space-2, 8px)));
background-color: var(--card-background-color, #fff);
background-image: linear-gradient(var(--rz-vb-tint), var(--rz-vb-tint));
color: var(--primary-text-color, #212121);
font-size: var(--ha-font-size-m, 14px);
line-height: 1.43;
}
.body {
display: flex;
align-items: flex-start;
gap: var(--ha-space-3, 12px);
min-inline-size: 0;
}
.icon {
flex: none;
inline-size: 24px;
block-size: 24px;
margin-block: -2px;
display: var(--rz-vb-icon, block);
color: var(--rz-vb-mark);
fill: currentColor;
}
.message {
margin: 0;
min-inline-size: 0;
overflow-wrap: break-word;
hyphens: var(--rz-vb-hyphens, manual);
text-wrap: pretty;
}
.action {
justify-self: var(--rz-vb-action-align, end);
min-block-size: 40px;
margin-inline-start: var(--rz-vb-action-indent, 0);
padding: var(--rz-vb-action-padding, 0 var(--ha-space-4, 16px));
border: 1px solid currentColor;
border-radius: var(--ha-border-radius-pill, 9999px);
background: transparent;
color: inherit;
font: inherit;
font-weight: var(--ha-font-weight-medium, 500);
white-space: var(--rz-vb-action-wrap, nowrap);
cursor: pointer;
-webkit-tap-highlight-color: transparent;
}
.action:hover {
background: color-mix(in srgb, currentColor 8%, transparent);
}
.action:active {
background: color-mix(in srgb, currentColor 16%, transparent);
}
.action[aria-disabled="true"] {
cursor: progress;
}
.action:focus-visible {
outline: 2px solid currentColor;
outline-offset: 2px;
}
@container rz-version-banner (inline-size < 400px) {
.stuck {
--rz-vb-columns: minmax(0, 1fr);
--rz-vb-action-align: start;
--rz-vb-action-indent: calc(24px + var(--ha-space-3, 12px));
}
}
@container rz-version-banner (inline-size < 340px) {
.banner {
--rz-vb-columns: minmax(0, 1fr);
--rz-vb-action-align: start;
--rz-vb-action-indent: calc(24px + var(--ha-space-3, 12px));
}
}
@container rz-version-banner (inline-size < 180px) {
.banner {
--rz-vb-margin: var(--ha-space-1, 4px);
--rz-vb-padding: var(--ha-space-2, 8px);
--rz-vb-icon: none;
--rz-vb-hyphens: auto;
--rz-vb-action-align: stretch;
--rz-vb-action-indent: 0px;
--rz-vb-action-padding: 0 var(--ha-space-2, 8px);
--rz-vb-action-wrap: normal;
}
}
@media (forced-colors: active) {
.icon {
color: CanvasText;
}
}`}};customElements.get(ii)||customElements.define(ii,lo);function uo(e,t){return t.preview||!e?N:j`<rz-version-banner-r3
    .hass=${e}
    .domain=${t.domain}
    .version=${t.version}
    .name=${t.name}
  ></rz-version-banner-r3>`}function V(e,t){return e?j`<span lang="de">${e}</span>`:t??``}function es(e,t,n){e.dispatchEvent(new CustomEvent(t,{detail:n,bubbles:!0,composed:!0}))}function ts(e,t,n){if(e!==`grid`)return!1;let r=t&&`grid_options`in t?t.grid_options:void 0;return typeof((r&&typeof r==`object`&&`rows`in r?r.rows:void 0)??n)==`number`}function ns(e,t,n){if(!e.has(`hass`)||e.size>1)return!0;let r=e.get(`hass`);return!r||!t||r.language!==t.language||r.themes?.darkMode!==t.themes?.darkMode||n().some(e=>r.states[e]!==t.states[e])}function H(e,t){let n=[...e];return n.sort(t),n}var rs=`ptMetro`,is=`ptTram`,as=`ptBusCity`,os=`ptBusNight`,ss=`ptTrainS`;function cs(e){switch(e){case rs:return`mdi:subway-variant`;case is:return`mdi:tram`;case as:case os:return`mdi:bus`;case ss:return`mdi:train`;default:return null}}function ls(e){return cs(e)??`mdi:bus-stop`}var U=[`metro`,`sbahn`,`tram`,`badner`,`bus`,`night`],us={metro:`mdi:subway-variant`,sbahn:`mdi:train`,tram:`mdi:tram`,badner:`mdi:tram-side`,bus:`mdi:bus`,night:`mdi:weather-night`},ds=`WLB`;function ec(e){let t=e.toUpperCase();return/^N\d/.test(t)?`night`:/^U\d/.test(t)?`metro`:/^S\d/.test(t)?`sbahn`:t===ds?`badner`:/^\d+[A-Z]$/.test(t)?`bus`:`tram`}var tc=.72,nc=.45;function rc(e){if(e?.themes?.darkMode===!0)return`dark`;if(e?.themes?.darkMode===!1)return`light`}var ic=e=>Math.min(1,Math.max(0,e)),W=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,ac=e=>e<=.0031308?e*12.92:1.055*e**(1/2.4)-.055;function oc(e){let t=e.trim();if(!t||t.includes(`var(`))return null;let n=/^#[0-9a-f]{3,8}$/i.test(t)?t.slice(1):``;if(!n){let e=``;try{let n=document.createElement(`span`).style;n.color=t,e=n.color.trim()}catch{return null}let n=/^rgba?\(([^)]+)\)$/.exec(e);if(!n?.[1])return null;let[r,i,a]=n[1].split(/[,\s/]+/).filter(Boolean).map(Number);return r===void 0||i===void 0||a===void 0||![r,i,a].every(Number.isFinite)?null:[W(r/255),W(i/255),W(a/255)]}if((n.length===3||n.length===4)&&(n=Array.from(n.slice(0,3),e=>e+e).join(``)),n.length!==6&&n.length!==8)return null;let r=Number.parseInt(n.slice(0,6),16);return Number.isFinite(r)?[W((r>>16&255)/255),W((r>>8&255)/255),W((r&255)/255)]:null}function sc([e,t,n]){let r=Math.cbrt(.4122214708*e+.5363325363*t+.0514459929*n),i=Math.cbrt(.2119034982*e+.6806995451*t+.1073969566*n),a=Math.cbrt(.0883024619*e+.2817188376*t+.6299787005*n);return[.2104542553*r+.793617785*i-.0040720468*a,1.9779984951*r-2.428592205*i+.4505937099*a,.0259040371*r+.7827717662*i-.808675766*a]}function cc([e,t,n]){let r=(e+.3963377774*t+.2158037573*n)**3,i=(e-.1055613458*t-.0638541728*n)**3,a=(e-.0894841775*t-1.291485548*n)**3;return[4.0767416621*r-3.3077115913*i+.2309699292*a,-1.2684380046*r+2.6097574011*i-.3413193965*a,-.0041960863*r-.7034186147*i+1.707614701*a]}var lc=([e,t,n])=>`#`+[e,t,n].map(e=>Math.round(ic(ac(e))*255).toString(16).padStart(2,`0`)).join(``),uc=([e,t,n])=>.2126*e+.7152*t+.0722*n;function dc(e,t){let n=oc(e),r=oc(t);if(!n||!r)return null;let i=uc(n),a=uc(r);return(Math.max(i,a)+.05)/(Math.min(i,a)+.05)}function el(e,t,n){let r=oc(e),i=oc(t);return!r||!i?null:`#`+[0,1,2].map(e=>ic(ac(r[e])*n+ac(i[e])*(1-n))).map(e=>Math.round(e*255).toString(16).padStart(2,`0`)).join(``)}function tl(e,t){if(t===void 0)return null;let n=oc(e);if(!n)return null;let[r,i,a]=sc(n),o=t===`dark`?Math.max(tc,r):Math.min(nc,r);if(o===r)return lc(n);let s=Math.hypot(i,a),c=Math.atan2(a,i),l=cc([o,s*Math.cos(c),s*Math.sin(c)]);return lc([ic(l[0]),ic(l[1]),ic(l[2])])}var nl={LB:`WLB`,"25BR":`25B`};function rl(e){return nl[e]??e}var il=[`mdi:exit-run`,`mdi:exit-to-app`,`mdi:door-open`,`mdi:stairs`],al={"mdi:exit-run":{labelKey:`icon_mdi_exit_run`,glyphPointsTo:`right`},"mdi:exit-to-app":{labelKey:`icon_mdi_exit_to_app`,glyphPointsTo:`right`},"mdi:door-open":{labelKey:`icon_mdi_door_open`},"mdi:stairs":{labelKey:`icon_mdi_stairs`}};function G(e,t){return typeof e==`boolean`?e:t}[...il];function ol(e,t){let n={};if(!e||typeof e!=`object`)return n;for(let[r,i]of Object.entries(e))t.has(r)||(n[r]=i);return n}function sl(e){if(!e||typeof e!=`object`)return;let t={};for(let[n,r]of Object.entries(e)){let e=typeof r==`number`?r:typeof r==`string`?Number(r):NaN;if(!Number.isFinite(e)||e<0||e>120){console.warn(`[wiener-linien-austria] walk_times["${n}"] = ${JSON.stringify(r)} is not a finite number in 0..120 — dropping`);continue}let i=n.split(`|`),a=i.length>=3?`${i[0]}|${i[1]}`:n,o=Math.round(e),s=t[a];t[a]=s===void 0?o:Math.max(s,o)}return Object.keys(t).length?t:void 0}var cl=e=>Math.max(0,Math.min(20,Math.round(e)));function ll(e){if(typeof e==`string`&&e.trim()===``||typeof e!=`number`&&typeof e!=`string`)return;let t=Number(e);return Number.isFinite(t)?cl(t):void 0}function ul(e){if(!e||typeof e!=`object`)return;let t={};for(let[n,r]of Object.entries(e)){if(typeof n!=`string`||!n.length)continue;let e=n.toUpperCase();r===`H`||r===`R`?t[e]=r:r!==void 0&&r!==``&&r!==`Both`&&console.warn(`[wiener-linien-austria] line_directions["${n}"] = ${JSON.stringify(r)} is not "H" / "R" / "Both" — dropping`)}return Object.keys(t).length?t:void 0}function dl(e){if(typeof e==`string`)return e.startsWith(`sensor.`)?{entity:e}:(console.warn(`[wiener-linien-austria] entities[] entry ${JSON.stringify(e)} is not a sensor.* entity — dropping`),null);if(!e||typeof e!=`object`)return console.warn(`[wiener-linien-austria] entities[] entry ${JSON.stringify(e)} is not a string or object — dropping`),null;let t=e,n=typeof t.entity==`string`?t.entity:null;if(!n?.startsWith(`sensor.`))return console.warn(`[wiener-linien-austria] entities[] entry has missing or non-sensor.* entity field`,e),null;let r=eu(n,t),i=ll(t.max_departures);return i!==void 0&&(r.max_departures=i),r}function eu(e,t){let n={entity:e};if(Array.isArray(t.lines)){let e=t.lines.filter(e=>typeof e==`string`&&e.length>0).map(rl);e.length&&(n.lines=e)}(t.direction===`H`||t.direction===`R`)&&(n.direction=t.direction);let r=ul(t.line_directions);r&&(n.line_directions=r);let i=sl(t.walk_times);return i&&(n.walk_times=i),n}var tu=/* @__PURE__ */ new Set(/* @__PURE__ */ `type.entities.entity.lines.direction.walk_times.max_departures.line_colors.show_accessibility.accessibility_only.show_cooling.show_traffic_info.show_elevator_info.show_escalator_info.show_delay.show_delay_colors.show_type_icon.show_platform.show_hero_metric.show_departures.show_departure_time.show_stops_ahead.show_stop_times.stops_ahead_modes.show_qr_button.hide_header.hide_attribution.layout`.split(`.`)),K={max_departures:6,show_accessibility:!1,accessibility_only:!1,show_cooling:!1,show_traffic_info:!0,show_elevator_info:!0,show_escalator_info:!1,show_delay:!0,show_delay_colors:!0,show_type_icon:!1,show_platform:!0,show_hero_metric:!0,show_departures:!0,show_departure_time:!1,show_stops_ahead:!0,show_stop_times:!1,show_qr_button:!0,hide_header:!1,hide_attribution:!1,layout:`stacked`};function nu(e){if(!Array.isArray(e))return[...U];let t=new Set(U),n=/* @__PURE__ */ new Set;for(let r of e)typeof r==`string`&&t.has(r)&&n.add(r);return U.filter(e=>n.has(e))}function ru(e){let t=[];Array.isArray(e.entities)?t=e.entities:typeof e.entity==`string`&&(t=[{entity:e.entity,lines:e.lines,direction:e.direction,walk_times:e.walk_times}]);let n=[],r=/* @__PURE__ */ new Set;for(let e of t){let t=dl(e);t&&(r.has(t.entity)||(r.add(t.entity),n.push(t)))}let i=ll(e.max_departures)??K.max_departures,a={};if(e.line_colors&&typeof e.line_colors==`object`){let t=/^#(?:[0-9A-Fa-f]{3,4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/;for(let[n,r]of Object.entries(e.line_colors))typeof r==`string`&&t.test(r.trim())&&(a[n.toUpperCase()]=r.trim())}let o=ol(e,tu),s=G(e.show_accessibility,K.show_accessibility),c=G(e.show_delay,K.show_delay),l=G(e.show_stops_ahead,K.show_stops_ahead);return{...o,type:typeof e.type==`string`&&e.type?e.type:`custom:wiener-linien-austria-card`,entities:n,max_departures:i,line_colors:a,show_accessibility:s,accessibility_only:s&&G(e.accessibility_only,K.accessibility_only),show_cooling:G(e.show_cooling,K.show_cooling),show_traffic_info:G(e.show_traffic_info,K.show_traffic_info),show_elevator_info:G(e.show_elevator_info,K.show_elevator_info),show_escalator_info:G(e.show_escalator_info,K.show_escalator_info),show_delay:c,show_delay_colors:c&&G(e.show_delay_colors,K.show_delay_colors),show_type_icon:G(e.show_type_icon,K.show_type_icon),show_platform:G(e.show_platform,K.show_platform),show_hero_metric:G(e.show_hero_metric,K.show_hero_metric),show_departures:G(e.show_departures,K.show_departures),show_departure_time:G(e.show_departure_time,K.show_departure_time),show_stops_ahead:l,show_stop_times:l&&G(e.show_stop_times,K.show_stop_times),stops_ahead_modes:nu(e.stops_ahead_modes),show_qr_button:G(e.show_qr_button,K.show_qr_button),hide_header:G(e.hide_header,K.hide_header),hide_attribution:G(e.hide_attribution,K.hide_attribution),layout:e.layout===`tabs`?`tabs`:`stacked`}}function q(e,t,n={},r=`var(--primary-color)`){let i=e.toUpperCase();if(t[i]!==void 0)return{background:t[i]};if(/^N\d/.test(i))return{background:ur,color:dr};let a=n[e]??n[i];return a?.bg?a.fg?{background:`#${a.bg}`,color:`#${a.fg}`}:{background:`#${a.bg}`}:{background:r}}function iu(e,t,n={},r=`var(--primary-color)`){return q(e,t,n,r).background}function au(e,t,n={},r,i=`var(--primary-color)`){let a=q(e,t,n,i);return{fill:a.background,ink:a.color,text:tl(a.background,r)??void 0}}function ou(e){return du(e,e=>typeof e.diva==`number`&&Array.isArray(e.departures)&&!!e.next_by_line&&typeof e.next_by_line==`object`)}function su(e,t=[]){let n=ou(e),r=n.filter(e=>t.includes(e)),i=r.length>0?r:n;return i.find(t=>((e?.states[t]?.attributes)?.departures?.length??0)>0)??i[0]}function cu(e,t=[]){let n=new Set(ou(e));for(let e of t)e&&n.add(e);return H(n)}function lu(e,t){let n=e?.states?.[t];return n?n.state===`unavailable`||!!n.attributes?.connection_lost_since:!1}function uu(e,t){return e?t.map(e=>e.entity).filter(t=>!e.states?.[t]):[]}function du(e,t){if(!e)return[];let n=[];for(let[r,i]of Object.entries(e.states??{}))r.startsWith(`sensor.`)&&t(i?.attributes??{})&&n.push(r);return n.sort(),n}function ed(e,t){return!e||!t?{}:e.states?.[t]?.attributes?.line_colors??{}}function td(e,t){if(!e)return{};let n={};for(let r of t)for(let[t,i]of Object.entries(ed(e,r)))t in n||(n[t]=i);return n}function nd(e){return Number.isFinite(e.countdown)?e.countdown:1/0}function rd(e,t){return`${e}|${t}`}function id(e){let t=[],n=/* @__PURE__ */ new Set;for(let r of e?.departures??[]){let e=r.direction??``,i=`${r.line}|${e}|${r.towards}`;n.has(i)||(n.add(i),t.push({line:r.line,direction:e,towards:r.towards,type:r.type}))}return t.sort((e,t)=>e.line===t.line?e.towards.localeCompare(t.towards):e.line.localeCompare(t.line)),t}function ad(e){let t=/* @__PURE__ */ new Map;for(let n of e?.departures??[]){let e=n.direction??``,r=rd(n.line,e),i=t.get(r);i||(i={line:n.line,direction:e,type:n.type,termini:[]},t.set(r,i)),n.towards&&!i.termini.includes(n.towards)&&i.termini.push(n.towards)}let n=Array.from(t.values());return n.sort((e,t)=>e.line===t.line?e.direction.localeCompare(t.direction):e.line.localeCompare(t.line)),n}function od(e,t){if(!e.length)return t.full;let n=e.slice(0,3).join(` / `),r=e.length>3?` +${e.length-3}`:``;return`${t.short}: ${n}${r}`}function sd(e,t){let n=/* @__PURE__ */ new Set;for(let r of e?.tracked_line_keys??[]){let[e,i]=r.split(`|`,2);t&&e!==t||(i===`H`||i===`R`)&&n.add(i)}if(n.size===0)for(let r of e?.departures??[])t&&r.line!==t||(r.direction===`H`||r.direction===`R`)&&n.add(r.direction);let r=[...n];return{available:n,unknown:n.size===0,oneWay:n.size===1?r[0]??null:null}}function cd(e,t){if(t.size===0)return[...e];let n=e.filter(e=>t.has(e));for(let e of t)n.includes(e)||n.push(e);return n}function ld(e){if(e?.tracked_lines?.length)return H(e.tracked_lines);let t=/* @__PURE__ */ new Set;if(e?.lines_at_stop?.length)for(let n of e.lines_at_stop)t.add(n);for(let n of e?.departures??[])n.line&&t.add(n.line);return H(t)}function ud(e,t){let n=/* @__PURE__ */ new Set;for(let r of t){let t=e?.states?.[r]?.attributes;for(let e of ld(t))n.add(e)}return H(n)}function dd(e,t){let{lines:n,direction:r,line_directions:i,walk_times:a,accessibility_only:o}=t,s=n&&n.length?new Set(n.map(rl)):null;return e.filter(e=>{if(s&&!s.has(e.line))return!1;let t=i?.[e.line]??r;if(t&&e.direction!==t)return!1;if(a){let t=a[rd(e.line,e.direction??``)];if(typeof t==`number`&&e.countdown<t)return!1}return!(o&&!e.barrier_free)})}function ef(e,t){return e!==!1&&Array.isArray(t.stops_ahead)&&t.stops_ahead.length>0}function tf(e,t){let{lines:n,picked:r,lineDirections:i,stopDirection:a}=t,o=e=>i[e]??a,s=ad(e).filter(e=>{if(r.size>0&&!r.has(e.line))return!1;let t=o(e.line);return!t||e.direction===t}),c=new Set(s.map(e=>e.line)),l=cd(n,r),u=[];for(let e of l){if(c.has(e))continue;let t=o(e);for(let n of t?[t]:[`H`,`R`])u.push({line:e,direction:n,type:``,termini:[]})}return H([...s,...u],(e,t)=>e.line===t.line?e.direction.localeCompare(t.direction):e.line.localeCompare(t.line))}function nf(e){return e.replace(/[^A-Za-z0-9_]/g,`_`)}function rf(e,t){let n=new Set(e);return n.has(t)?n.delete(t):n.add(t),n}function af(e,t,n){var r;let i=null;return typeof t==`number`&&typeof n==`number`?i=`https://stadtplan.wien.gv.at/#/@${n},${t},17.5,0,0,standard/themes`:e&&(i=`https://www.openstreetmap.org/search?query=${encodeURIComponent(`${e}, Wien`)}`),i&&(typeof(r=i)==`string`&&/^https?:\/\//i.test(r)?r:``)||null}var of=[`Voraussichtliche Dauer`,`Grund`],sf=/^(Linien?\s+[^:]{1,60}):\s*/,cf=RegExp(`${sf.source}$`),lf=RegExp(`^(${of.join(`|`)}):\\s*(.+)$`),uf=RegExp(`(?<=\\S)\\s*(?=(?:${of.join(`|`)}):)`,`g`),df=[[/* @__PURE__ */ RegExp(`^Die\\s+(?:Störung|Sperre|Umleitung|Unterbrechung|Behinderung)\\s+dauert\\s+voraussichtlich\\s+bis\\s+(.+)$`,`i`),`Voraussichtliche Dauer`],[/^Grund\s+(?:dafür|hierfür)\s+(?:ist|sind)\s+(?:eine?\s+)?(.+)$/i,`Grund`]];function ep(e){for(let[t,n]of df){let r=t.exec(e);if(r?.[1])return{label:n,value:r[1]}}return null}var tp=`mdi:information-outline`,np=[[/bauarbeit|baustelle|gleisbau|bauma(ß|ss)nahme/i,`mdi:excavator`],[/verkehrsunfall|unfall|kollision|zusammensto(ß|ss)/i,`mdi:car-emergency`],[/rettung|sanit(ä|ae)|notarzt/i,`mdi:ambulance`],[/feuerwehr|brand/i,`mdi:fire-truck`],[/polizei/i,`mdi:police-badge`],[/falschparker|falsch\s+geparkt|verparkt/i,`mdi:tow-truck`],[/haltestellenverlegung|verlegung der haltestelle/i,`mdi:bus-stop`],[/netz(ä|ae)nderung/i,`mdi:transit-detour`],[/demonstration|kundgebung|veranstaltung|umzug|marathon/i,`mdi:account-group`],[/schnee|\beis|vereis|\bglatt|gl(ä|ae)tte/i,`mdi:snowflake`],[/sturm|unwetter|witterung|gewitter|hitze/i,`mdi:weather-lightning-rainy`],[/gebrechen|defekt|schaden|st(ö|oe)rung|reparatur|erneuerung|instandsetzung|ma(ß|ss)nahme|wartung/i,`mdi:wrench`]];function rp(e){for(let[t,n]of np)if(t.test(e))return n;return tp}var ip=/\bin\s+(Auf\/Ab|Auf|Ab)wärtsrichtung\b/i;function ap(e){let t=(typeof e==`string`?e:``).split(/\n+/).map(e=>e.replace(/\s+/g,` `).trim()).filter(Boolean),n=t.findIndex(e=>/^Fahrtreppe fährt\b/i.test(e)),r=t[n===-1?0:n]??``,i=t.filter((e,t)=>t!==(n===-1?0:n));return{where:cp(r.replace(/^Fahrtreppe fährt\s*/i,``).replace(ip,``).replace(/\s+/g,` `).trim()),notes:i}}function op(e){return e.split(/\s+-\s+/).map(e=>e.trim().replace(/\.$/,``)).filter(Boolean)}var sp=/^\d{1,2}[:.]\d{2}(\s*Uhr)?\.?$/i;function cp(e){let t=e.trim();return!t.endsWith(`.`)||/^\d+\.$/.test(t)?t:t.slice(0,-1)}function lp(e,t){if(e===`Grund`){for(let[e,n]of np)if(e.test(t))return n;return tp}return e===`Voraussichtliche Dauer`?sp.test(t.trim())?`mdi:clock-outline`:`mdi:calendar-clock`:tp}var up=/* @__PURE__ */ new Set([`P`,`DIV`,`LI`,`UL`,`OL`,`TR`,`H1`,`H2`,`H3`,`H4`,`H5`,`H6`]),dp=/* @__PURE__ */ new Set([`SCRIPT`,`STYLE`,`TEMPLATE`,`IFRAME`,`SVG`,`NOSCRIPT`]);function em(e){let t=new DOMParser().parseFromString(e,`text/html`),n=[],r=``,i=()=>{let e=r.replace(/\s+/g,` `).trim();e&&n.push(e),r=``},a=e=>{let t=e.split(/\r?\n/);r+=t[0]??``;for(let e=1;e<t.length;e+=1)i(),r+=t[e]??``},o=e=>{let t=e.childNodes;for(let e=0;e<t.length;e+=1){let n=t[e];if(!n)continue;if(n.nodeType===Node.TEXT_NODE){a(n.nodeValue??``);continue}if(n.nodeType!==Node.ELEMENT_NODE)continue;let r=n.tagName.toUpperCase();dp.has(r)||(r===`BR`?i():(o(n),up.has(r)&&i()))}};return o(t.body),i(),n}function tm(e){let t=[],n=e,r=sf.exec(n);r&&(t.push(`${r[1]}:`),n=n.slice(r[0].length));for(let e of n.split(uf)){let n=e.trim();n&&t.push(n)}return t}var nm=40;function rm(e){if(typeof e!=`string`||/[\r\n]/.test(e.trim()))return null;let t=cm.exec(e.trim())?.[2]?.trim();if(!t||t.length>nm)return null;for(let[e,n]of np)if(e.test(t))return{label:`Grund`,value:cp(t),icon:n};return null}function im(e,t,n){let r=[],i=[],a=/* @__PURE__ */ new Set,o=typeof e==`string`||typeof e==`number`?String(e):``;for(let e of em(o))for(let t of tm(e)){let e=lf.exec(t);if(e?.[1]&&e[2]){if(a.has(e[1]))continue;a.add(e[1]);let t=cp(e[2]);i.push({label:e[1],value:t,icon:lp(e[1],t)});continue}let n=ep(t);if(n&&!a.has(n.label)){a.add(n.label);let e=cp(n.value);i.push({label:n.label,value:e,icon:lp(n.label,e)});continue}let o=cf.exec(t);o?.[1]?r.push({kind:`heading`,text:o[1]}):r.push({kind:`para`,text:t})}if(!a.has(`Grund`)&&(r.length||i.length)){let e=function(e){let t=typeof e==`string`?e.trim():``;return t?{label:`Grund`,value:t,icon:lp(`Grund`,t)}:null}(n)??rm(t);e&&i.push(e)}return{blocks:r,facts:i}}var am=/^(\p{Lu}[\p{L} /-]{1,23}):\s*(.*)$/u,om=48;function sm(e){let t=em(typeof e==`string`?e:``),n={heading:``,paras:[],facts:[]},r=t[0];r!==void 0&&t.length>1&&r.length<=om&&!/[.!?:]$/.test(r)&&(n.heading=r,t.shift());let i=null;for(let e of t){let t=am.exec(e);t?.[1]?(i={label:t[1],value:t[2]??``},n.facts.push(i)):i?i.value=i.value?`${i.value} ${e}`:e:n.paras.push(e)}return n.facts=n.facts.filter(e=>e.value),n}var cm=/^(?:Linien?\s+)?([^:]{1,80}):\s*(\S.*)$/;function lm(e,t){let n=cm.exec(e.trim());if(!n)return e;let[,r,i]=n,a=new Set(t.map(e=>rl(e.trim()).toUpperCase()));if(!a.size)return e;let o=r.split(/\s*(?:,|\/|\bund\b)\s*/).map(e=>e.trim()).filter(Boolean);return o.length&&o.every(e=>a.has(rl(e).toUpperCase()))?i:e}var um=`M18,11H13V6H18M16.5,17A1.5,1.5 0 0,1 15,15.5A1.5,1.5 0 0,1 16.5,14A1.5,1.5 0 0,1 18,15.5A1.5,1.5 0 0,1 16.5,17M11,11H6V6H11M7.5,17A1.5,1.5 0 0,1 6,15.5A1.5,1.5 0 0,1 7.5,14A1.5,1.5 0 0,1 9,15.5A1.5,1.5 0 0,1 7.5,17M12,2C7.58,2 4,2.5 4,6V15.5A3.5,3.5 0 0,0 7.5,19L6,20.5V21H18V20.5L16.5,19A3.5,3.5 0 0,0 20,15.5V6C20,2.5 16.42,2 12,2Z`,dm=`M19,16.94V8.5C19,5.71 16.39,5.1 13,5L13.75,3.5H17V2H7V3.5H11.75L11,5C7.86,5.11 5,5.73 5,8.5V16.94C5,18.39 6.19,19.6 7.59,19.91L6,21.5V22H8.23L10.23,20H14L16,22H18V21.5L16.5,20H16.42C18.11,20 19,18.63 19,16.94M12,18.5A1.5,1.5 0 0,1 10.5,17A1.5,1.5 0 0,1 12,15.5A1.5,1.5 0 0,1 13.5,17A1.5,1.5 0 0,1 12,18.5M17,14H7V9H17V14Z`,eh=`M18,11H6V6H18M16.5,17A1.5,1.5 0 0,1 15,15.5A1.5,1.5 0 0,1 16.5,14A1.5,1.5 0 0,1 18,15.5A1.5,1.5 0 0,1 16.5,17M7.5,17A1.5,1.5 0 0,1 6,15.5A1.5,1.5 0 0,1 7.5,14A1.5,1.5 0 0,1 9,15.5A1.5,1.5 0 0,1 7.5,17M4,16C4,16.88 4.39,17.67 5,18.22V20A1,1 0 0,0 6,21H7A1,1 0 0,0 8,20V19H16V20A1,1 0 0,0 17,21H18A1,1 0 0,0 19,20V18.22C19.61,17.67 20,16.88 20,16V6C20,2.5 16.42,2 12,2C7.58,2 4,2.5 4,6V16Z`,th=`M12,2C8,2 4,2.5 4,6V15.5A3.5,3.5 0 0,0 7.5,19L6,20.5V21H8.23L10.23,19H14L16,21H18V20.5L16.5,19A3.5,3.5 0 0,0 20,15.5V6C20,2.5 16.42,2 12,2M7.5,17A1.5,1.5 0 0,1 6,15.5A1.5,1.5 0 0,1 7.5,14A1.5,1.5 0 0,1 9,15.5A1.5,1.5 0 0,1 7.5,17M11,10H6V6H11V10M13,10V6H18V10H13M16.5,17A1.5,1.5 0 0,1 15,15.5A1.5,1.5 0 0,1 16.5,14A1.5,1.5 0 0,1 18,15.5A1.5,1.5 0 0,1 16.5,17Z`,nh=`M22 7V16C22 16.71 21.62 17.36 21 17.72V19.25C21 19.66 20.66 20 20.25 20H19.75C19.34 20 19 19.66 19 19.25V18H12V19.25C12 19.66 11.66 20 11.25 20H10.75C10.34 20 10 19.66 10 19.25V17.72C9.39 17.36 9 16.71 9 16V7C9 4 12 4 15.5 4S22 4 22 7M13 15C13 14.45 12.55 14 12 14S11 14.45 11 15 11.45 16 12 16 13 15.55 13 15M20 15C20 14.45 19.55 14 19 14S18 14.45 18 15 18.45 16 19 16 20 15.55 20 15M20 7H11V11H20V7M7 9.5C6.97 8.12 5.83 7 4.45 7.05C3.07 7.08 1.97 8.22 2 9.6C2.03 10.77 2.86 11.77 4 12V20H5V12C6.18 11.76 7 10.71 7 9.5Z`;function rh(e){switch(e){case`mdi:subway-variant`:return um;case`mdi:tram`:return dm;case`mdi:bus`:return eh;case`mdi:train`:return th;default:return nh}}var ih=1;function ah(e,t,n){let r=Math.abs(e);return{start:r>ih,end:r+t<n-ih}}function oh(e,t,n,r,i,a){let o=Math.max(0,i-r),s=e=>Math.min(o,Math.max(0,e));if(e-a<n){let t=s(e-a);return t===n?null:t}let c=e+t;if(c+a>n+r){let e=s(c+a-r);return e===n?null:e}return null}function sh(e){return Math.max(48,Math.round(e*.7))}function ch(e,t){if(!e||!t)return null;let n=Date.parse(e),r=Date.parse(t);return!Number.isFinite(n)||!Number.isFinite(r)?null:Math.round((r-n)/6e4)}var lh=`Europe/Vienna`;new Intl.DateTimeFormat(`en-GB`,{year:`numeric`,month:`2-digit`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hourCycle:`h23`,timeZone:lh});function J(e,t=`de`){if(!e)return``;let n=Date.parse(e);if(!Number.isFinite(n))return e;try{return new Date(n).toLocaleString(t===`en`?`en-GB`:`de-AT`,{hour:`2-digit`,minute:`2-digit`,day:`2-digit`,month:`2-digit`,timeZone:lh})}catch{return e}}function uh(e,t){if(!e)return null;let n=Date.parse(e);return Number.isFinite(n)&&n>t?n:null}function dh(e,t){let n=Number.isFinite(e.countdown)?e.countdown:null,r=ch(e.time_planned,e.time_real),i=``;n!==null&&n<=0?i=`now`:!t.showDelayColors||r===null?i=``:r>=1?i=`late`:r<=-1&&(i=`early`);let a=!!(e.traffic_jam||t.showAccessibility&&typeof e.barrier_free==`boolean`||t.showCooling&&e.cooling);return{countdown:n,signedDelay:r,cdState:i,hasFlags:a,platform:t.showPlatform&&e.platform?e.platform:null}}var eg=3e5;function tg(e,t){return`${e}|${t}`}function ng(e,t,n){if(!e||n>=e.validUntil)return!0;if(Object.hasOwn(e.runTimes,t))return!1;let r=e.asked.get(t);return r===void 0||n-r>=36e5}function rg(e,t,n){let r=new Map(e&&n<e.validUntil?e.asked:[]);return r.set(t,n),r}function ig(e,t,n,r){let i=Date.parse(n.valid_until),a=n.run_times,o=n.no_stop,s=n.calling,c=n.notices;return{runTimes:a&&typeof a==`object`?a:{},noStop:o&&typeof o==`object`?o:{},calling:s&&typeof s==`object`?s:{},notices:c&&typeof c==`object`?c:{},validUntil:Number.isFinite(i)&&i>r?i:r+eg,asked:rg(e,t,r)}}function ag(e,t,n){return{runTimes:e?.runTimes??{},noStop:e?.noStop??{},calling:e?.calling??{},notices:e?.notices??{},validUntil:n+eg,asked:rg(e,t,n)}}var og=new Intl.DateTimeFormat(`de-AT`,{hour:`2-digit`,minute:`2-digit`,hourCycle:`h23`,timeZone:`Europe/Vienna`}),sg=6e4;function cg(e){return/* @__PURE__ */ new Date(Math.floor(e/6e4)*6e4)}function lg(e,t,n){if(t===void 0||!Number.isFinite(t))return null;let r=ug(e,n);if(r===null)return null;let i=t*6e4,a=cg(r+i),o={iso:a.toISOString(),clock:og.format(a)},s=e.time_planned?Date.parse(e.time_planned):NaN;if((e.time_real?Date.parse(e.time_real):NaN)-s>=sg){let e=cg(s+i);o.planned={clock:og.format(e),late:(a.getTime()-e.getTime())/6e4}}return o}function ug(e,t){for(let t of[e.time_real,e.time_planned]){let e=t?Date.parse(t):NaN;if(Number.isFinite(e))return e}return Number.isFinite(e.countdown)?t+e.countdown*6e4:null}function dg(e,t){if(e===void 0)return null;if(e===null)return{until:null};let n=Date.parse(e);return Number.isFinite(n)?n>t?{until:new Date(n)}:null:{until:null}}var e_=6e4;function t_(e){return og.format(e)}function n_(e,t,n,r,i){let a=dg(n,i);if(!a)return{minutes:t,skip:null};let o=r_(e,r);return o===void 0?t===void 0?{skip:a}:{minutes:t,skip:null}:`minutes`in o?{minutes:t??o.minutes,skip:null}:o.next?{skip:{until:null,next:o.next}}:{skip:r?.calls.length?{until:null}:a}}function r_(e,t){if(!t||!Array.isArray(t.between)||!Array.isArray(t.calls))return;let n=e.time_planned?Date.parse(e.time_planned):NaN,[r,i]=t.between,a=Date.parse(t.from),o=Date.parse(t.until);if(![n,r,i,a,o].every(Number.isFinite))return;let s=n+r*6e4-e_,c=n+i*6e4+e_;if(s<a||c>o)return;let l=null;for(let e of t.calls){let t=Date.parse(e);if(t>=s&&t<=c)return{minutes:(t-n)/6e4};t>c&&(l===null||t<l)&&(l=t)}return{next:l===null?null:new Date(l)}}var i_=new Intl.DateTimeFormat(`en-GB`,{year:`numeric`,timeZone:`Europe/Vienna`});function a_(e,t,n){let r=i_.format(e)===i_.format(n),i=t===`en`;return new Intl.DateTimeFormat(i?`en-GB`:`de-AT`,{day:i?`numeric`:`2-digit`,month:i?`short`:`2-digit`,...r?{}:{year:`numeric`},timeZone:`Europe/Vienna`}).format(e)}function o_(e){if(e.length===0)return[];let t=Math.min(...e.map(nd));return Number.isFinite(t)?t<=0?e.filter(e=>nd(e)<=0):e.filter(e=>nd(e)===t):[e[0]]}function s_(e,t){let n=o_(e),r=t.showHeroMetric?new Set(n):/* @__PURE__ */ new Set,i=e.filter(e=>!r.has(e));return{heroGroup:n,heroLead:n[0],rows:i.slice(0,t.maxDepartures)}}var c_=o`:host {
display: block;
}
.wl-editor {
display: flex;
flex-direction: column;
}
.wl-tabs {
display: flex;
gap: 2px;
padding: 0 8px;
background: var(--card-background-color);
border-bottom: 1px solid var(--divider-color);
position: sticky;
top: 0;
z-index: 3;
}
.wl-tab {
flex: 1;
min-width: 0;
border: 0;
background: transparent;
cursor: pointer;
padding: 12px 8px 0;
font-size: 0.78125rem;
font-weight: 500;
line-height: 1.2;
letter-spacing: 0.02em;
text-transform: uppercase;
color: var(--secondary-text-color);
}
.wl-tab[aria-selected="true"] {
color: var(--primary-color);
}
.wl-tab-label {
display: block;
overflow: hidden;
text-overflow: ellipsis;
white-space: nowrap;
}
.wl-tab-underline {
display: block;
height: 2px;
margin: 7px -8px -1px;
border-radius: 2px 2px 0 0;
background: transparent;
}
.wl-tab[aria-selected="true"] .wl-tab-underline {
background: var(--primary-color);
}
.wl-tab:focus-visible {
outline: 2px solid var(--primary-color);
outline-offset: -2px;
}
.wl-panel {
padding: 14px 16px 22px;
display: flex;
flex-direction: column;
gap: 16px;
}
.wl-panel--stops {
gap: 14px;
}
.wl-section {
border: 1px solid var(--divider-color);
border-radius: 10px;
background: var(--card-background-color);
overflow: hidden;
}
.wl-section-header {
display: flex;
align-items: center;
gap: 8px;
padding: 10px 12px;
background: var(--secondary-background-color);
border-bottom: 1px solid var(--divider-color);
}
.wl-section-title {
flex: 1;
min-width: 0;
font-size: 0.875rem;
font-weight: 500;
line-height: 1.35;
color: var(--primary-text-color);
overflow-wrap: anywhere;
}
.wl-section-hint {
font-size: 0.71875rem;
font-weight: 400;
line-height: 1.35;
color: var(--secondary-text-color);
text-align: right;
}
.wl-section-body {
padding: 6px 12px 12px;
display: flex;
flex-direction: column;
}
.wl-section-body ha-form {
display: block;
}
.wl-group {
display: flex;
flex-direction: column;
gap: 7px;
}
.wl-group-head {
display: flex;
align-items: baseline;
gap: 8px;
}
.wl-label {
font-size: 0.75rem;
font-weight: 400;
line-height: 1.4;
color: var(--secondary-text-color);
}
.wl-label--grow {
flex: 1;
min-width: 0;
}
.wl-note {
font-size: 0.71875rem;
font-weight: 400;
line-height: 1.5;
color: var(--secondary-text-color);
}
.wl-divide {
padding-top: 12px;
border-top: 1px solid var(--divider-color);
}
.wl-chips {
display: flex;
flex-wrap: wrap;
gap: 7px;
}
.wl-chip {
--wl-chip-color: var(--primary-color);
--wl-chip-text: var(--primary-text-color);
--wl-chip-ink: #fff;
position: relative;
display: flex;
align-items: center;
gap: 5px;
height: 34px;
padding: 0 10px;
border-radius: 5px;
border: 2px solid var(--wl-chip-text);
background: transparent;
color: var(--wl-chip-text);
font-size: 0.8125rem;
font-weight: 700;
line-height: 1;
white-space: nowrap;
cursor: pointer;
forced-color-adjust: none;
}
.wl-chip::before {
content: "";
position: absolute;
left: 0;
right: 0;
top: -5px;
bottom: -5px;
}
.wl-chip[aria-pressed="true"] {
background: var(--wl-chip-color);
border-color: var(--wl-chip-color);
color: var(--wl-chip-ink);
}
.wl-chip:hover {
background: color-mix(in srgb, var(--wl-chip-color) 16%, transparent);
}
.wl-chip[aria-pressed="true"]:hover {
background: color-mix(in srgb, var(--wl-chip-color) 88%, #000);
}
.wl-chip[aria-disabled="true"],
.wl-chip[aria-disabled="true"]:hover {
border-style: dashed;
border-color: var(--secondary-text-color);
background: transparent;
color: var(--secondary-text-color);
opacity: 0.65;
cursor: not-allowed;
}
.wl-chip:focus-visible {
outline: 2px solid var(--primary-color);
outline-offset: 2px;
}
.wl-chip-mode {
font-size: 0.6875rem;
font-weight: 700;
line-height: 1;
opacity: 0.85;
}
.wl-chip-mode ha-icon {
--mdc-icon-size: 14px;
display: block;
}
.wl-badge {
--wl-chip-ink: #fff;
flex: none;
min-width: 34px;
height: 24px;
padding: 0 7px;
box-sizing: border-box;
border-radius: 5px;
color: var(--wl-chip-ink);
font-size: 0.75rem;
font-weight: 700;
line-height: 24px;
text-align: center;
forced-color-adjust: none;
}
.wl-dirs {
display: flex;
gap: 6px;
flex-wrap: wrap;
}
.wl-dir {
flex: 1;
min-width: 0;
min-height: 34px;
padding: 4px 9px;
border-radius: 6px;
border: 1px solid var(--divider-color);
background: var(--card-background-color);
color: var(--primary-text-color);
font-size: 0.78125rem;
font-weight: 500;
line-height: 1.3;
text-align: center;
overflow-wrap: anywhere;
cursor: pointer;
}
.wl-dir[aria-pressed="true"] {
border-color: var(--primary-color);
background: var(--wl-ripple);
color: var(--primary-color);
}
.wl-dir:hover:not([aria-disabled="true"]) {
background: var(--wl-hover);
}
.wl-dir[aria-disabled="true"] {
border-style: dashed;
background: transparent;
color: var(--secondary-text-color);
opacity: 0.65;
cursor: not-allowed;
}
.wl-dir:focus-visible {
outline: 2px solid var(--primary-color);
outline-offset: 2px;
}
.wl-dir--compact {
flex: 1 1 0;
min-width: 44px;
}
.wl-dir--compact ha-icon {
--mdc-icon-size: 16px;
}
.wl-override-row {
display: flex;
align-items: center;
gap: 8px;
flex-wrap: wrap;
}
.wl-override-row .wl-dirs {
flex: 1;
min-width: 0;
gap: 5px;
}
.wl-walk-list {
display: flex;
flex-direction: column;
gap: 6px;
}
.wl-cap-row {
display: flex;
align-items: center;
gap: 4px;
min-height: 44px;
}
.wl-cap-reset--idle {
visibility: hidden;
}
.wl-cap-row .wl-icon-btn {
border-color: transparent;
background: transparent;
}
.wl-step-value:disabled {
opacity: 0.4;
cursor: not-allowed;
}
.wl-walk-row {
display: flex;
align-items: center;
gap: 8px;
min-height: 44px;
}
.wl-walk-dest {
flex: 1;
min-width: 0;
font-size: 0.8125rem;
font-weight: 400;
line-height: 1.35;
color: var(--primary-text-color);
overflow-wrap: anywhere;
}
.wl-stepper {
display: flex;
align-items: center;
flex: none;
border: 1px solid var(--divider-color);
border-radius: 6px;
overflow: hidden;
background: var(--card-background-color);
}
.wl-step-btn {
width: 34px;
height: 36px;
display: flex;
align-items: center;
justify-content: center;
border: 0;
background: transparent;
color: var(--secondary-text-color);
cursor: pointer;
}
.wl-step-btn ha-icon {
--mdc-icon-size: 18px;
}
.wl-step-btn:hover:not(:disabled) {
background: var(--wl-hover);
}
.wl-step-btn:disabled {
opacity: 0.4;
cursor: not-allowed;
}
.wl-step-btn:focus-visible {
outline: 2px solid var(--primary-color);
outline-offset: -2px;
}
.wl-step-value {
width: 38px;
box-sizing: border-box;
padding: 0 2px;
border: 0;
border-left: 1px solid var(--divider-color);
border-right: 1px solid var(--divider-color);
background: transparent;
color: var(--primary-text-color);
font-size: 0.84375rem;
font-weight: 500;
line-height: 36px;
text-align: center;
font-variant-numeric: tabular-nums;
-moz-appearance: textfield;
appearance: textfield;
}
.wl-step-value::placeholder {
color: var(--secondary-text-color);
font-weight: 400;
opacity: 1;
}
.wl-step-value::-webkit-outer-spin-button,
.wl-step-value::-webkit-inner-spin-button {
-webkit-appearance: none;
margin: 0;
}
.wl-step-value:focus-visible {
outline: 2px solid var(--primary-color);
outline-offset: -2px;
}
.wl-color-row {
display: flex;
align-items: center;
gap: 8px;
width: 100%;
}
.wl-color-field {
position: relative;
flex: 1;
display: flex;
align-items: center;
gap: 8px;
min-height: 44px;
padding: 0 10px;
border: 1px solid var(--divider-color);
border-radius: 8px;
background: var(--card-background-color);
cursor: pointer;
}
.wl-swatch {
width: 22px;
height: 22px;
border-radius: 5px;
border: 1px solid var(--divider-color);
forced-color-adjust: none;
}
.wl-color-hex {
font-size: 0.78125rem;
line-height: 1;
font-family: ui-monospace, Menlo, monospace;
color: var(--primary-text-color);
}
.wl-color-input {
position: absolute;
inset: 0;
opacity: 0;
cursor: pointer;
}
.wl-color-field:focus-within {
outline: 2px solid var(--primary-color);
outline-offset: 2px;
}
.wl-icon-btn {
flex: none;
width: 44px;
height: 44px;
display: flex;
align-items: center;
justify-content: center;
border: 1px solid var(--divider-color);
border-radius: 8px;
background: var(--card-background-color);
color: var(--secondary-text-color);
cursor: pointer;
}
.wl-icon-btn:hover:not(:disabled) {
background: var(--wl-hover);
}
.wl-icon-btn:disabled {
opacity: 0.45;
cursor: not-allowed;
}
.wl-icon-btn:focus-visible {
outline: 2px solid var(--primary-color);
outline-offset: 2px;
}
.wl-stop-body {
padding: 12px;
display: flex;
flex-direction: column;
gap: 14px;
}
.wl-index {
flex: none;
width: 22px;
height: 22px;
box-sizing: border-box;
border-radius: 11px;
background: var(--card-background-color);
border: 1px solid var(--divider-color);
color: var(--secondary-text-color);
font-size: 0.6875rem;
font-weight: 600;
line-height: 20px;
text-align: center;
}
.wl-empty {
display: flex;
flex-direction: column;
gap: 4px;
align-items: center;
text-align: center;
padding: 18px 14px;
border: 1px dashed var(--divider-color);
border-radius: 8px;
background: var(--wl-sunken);
}
.wl-empty-title {
font-size: 0.8125rem;
font-weight: 500;
line-height: 1.4;
color: var(--primary-text-color);
}
.wl-add {
display: flex;
align-items: center;
justify-content: center;
gap: 8px;
min-height: 44px;
border: 1px dashed var(--divider-color);
border-radius: 10px;
background: transparent;
color: var(--primary-color);
font-size: 0.84375rem;
font-weight: 500;
line-height: 1;
cursor: pointer;
}
.wl-add:hover {
background: var(--wl-hover);
}
.wl-add:focus-visible {
outline: 2px solid var(--primary-color);
outline-offset: 2px;
}
@media (forced-colors: active) {
.wl-chip,
.wl-badge,
.wl-swatch {
outline: 1px solid CanvasText;
}
.wl-chip[aria-pressed="true"]:not(:focus-visible),
.wl-dir[aria-pressed="true"]:not(:focus-visible) {
outline: 2px solid Highlight;
outline-offset: -2px;
}
}`,l_=o`:host {
--wl-sunken: color-mix(in srgb, var(--primary-text-color) 3%, var(--card-background-color));
--wl-hover: color-mix(in srgb, var(--primary-text-color) 6%, transparent);
--wl-ripple: color-mix(in srgb, var(--primary-color) 14%, transparent);
}`;function u_(e,t){let n={hassLanguage:t};return{t:t=>ri(`${e}.${t}`,n),et:t=>{let r=`${e}.editor.${t}`,i=ri(r,n);if(i!==r)return i;let a=`common.editor.${t}`,o=ri(a,n);return o===a?t:o}}}function d_(e,t,n){let r=(t,r)=>{let i=t.key===`ArrowRight`?1:t.key===`ArrowLeft`?-1:0;if(!i)return;t.preventDefault();let a=(r+i+e.length)%e.length,o=e[a];if(!o)return;n(o.key);let s=t.currentTarget.parentElement?.children[a];s instanceof HTMLElement&&s.focus()};return j`
    <div class="wl-tabs" role="tablist">
      ${e.map((e,i)=>j`<button
          type="button"
          class="wl-tab"
          role="tab"
          id=${`wl-tab-${e.key}`}
          aria-selected=${t===e.key?`true`:`false`}
          aria-controls=${t===e.key?`wl-panel-${e.key}`:N}
          tabindex=${t===e.key?`0`:`-1`}
          @click=${()=>n(e.key)}
          @keydown=${e=>r(e,i)}
        >
          <span class="wl-tab-label">${e.label}</span>
          <span class="wl-tab-underline" aria-hidden="true"></span>
        </button>`)}
    </div>
  `}function e1(e,t){return j`
    <div
      class=${e===`stops`?`wl-panel wl-panel--stops`:`wl-panel`}
      role="tabpanel"
      id=${`wl-panel-${e}`}
      aria-labelledby=${`wl-tab-${e}`}
    >
      ${t}
    </div>
  `}function t1(e,t){return j`
    <section class="wl-section">
      <header class="wl-section-header">
        <span class="wl-section-title">${e.title}</span>
        ${e.hint?j`<span class="wl-section-hint">${e.hint}</span>`:N}
      </header>
      <div class="wl-section-body">${t}</div>
    </section>
  `}function n1(e){return t1(e,j`<ha-form
      .hass=${e.hass}
      .data=${e.data}
      .schema=${e.schema}
      .computeLabel=${e.computeLabel}
      .computeHelper=${e.computeHelper}
      @value-changed=${t=>{t.stopPropagation(),e.onChange(t.detail.value)}}
    ></ha-form>`)}
/**
* @license
* Copyright 2020 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/var{I:r1}=tn,i1=e=>e.strings===void 0,a1={},o1=(e,t=a1)=>e._$AH=t,s1=ln(class extends un{constructor(e){
/**
* @license
* Copyright 2020 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
if(super(e),e.type!==R.PROPERTY&&e.type!==R.ATTRIBUTE&&e.type!==R.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!i1(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===M||t===N)return t;let n=e.element,r=e.name;if(e.type===R.PROPERTY){if(t===n[r])return M}else if(e.type===R.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(r))return M}else if(e.type===R.ATTRIBUTE&&n.getAttribute(r)===t+``)return M;return o1(e),t}});function Y(e){e.key!==`Escape`&&e.key!==`Tab`&&e.stopPropagation()}function c1(e,t){let n=e.trim(),r=n===``?NaN:Number(n);return n!==``&&!Number.isFinite(r)&&console.warn(`[wiener-linien-austria] walk-time "${e}" for ${t} is not a number — clearing`),Number.isFinite(r)&&r>0?Math.min(120,Math.max(1,Math.round(r))):null}function l1(e,t){let n=(n,r)=>{let i=e();i&&t(i.map(e=>e.entity===n?r({...e}):e))};return{toggleLine:(e,t)=>n(e,e=>{let n=new Set(e.lines??[]);return n.has(t)?n.delete(t):n.add(t),n.size?e.lines=[...n]:delete e.lines,e}),setDirections:(e,t)=>n(e,e=>(t.direction===null?delete e.direction:e.direction=t.direction,Object.keys(t.lineDirections).length?e.line_directions=t.lineDirections:delete e.line_directions,e)),setWalkTime:(e,t,r)=>n(e,e=>{let n={...e.walk_times};return r===null?delete n[t]:n[t]=r,Object.keys(n).length?e.walk_times=n:delete e.walk_times,e}),setMaxDepartures:(e,t)=>n(e,e=>(t===null?delete e.max_departures:e.max_departures=t,e)),remove:n=>{let r=e();r&&t(r.filter(e=>e.entity!==n))}}}function u1(e,t){let n=Array.isArray(t)?t.filter(e=>typeof e==`string`&&e.length>0):[],r=new Map(e.map(e=>[e.entity,e]));return n.map(e=>r.get(e)??{entity:e})}function d1(e,t,n){let r=t.et(n);return r===n?e?.localize?.(`ui.panel.lovelace.editor.card.generic.${n}`)||n:r}function e0(e,t,n){let r=n?.[t];if(r!==void 0)return r;let i=`${t}_helper`,a=e.et(i);return a===i?void 0:a}var t0=[{key:`show_wc`,icon:`mdi:human-male-female`,labelKey:`show_wc_short`},{key:`show_escalator`,icon:`mdi:escalator`,labelKey:`show_escalator_short`},{key:`show_elevator`,icon:`mdi:elevator`,labelKey:`show_elevator_short`},{key:`show_clock`,icon:`mdi:clock-outline`,labelKey:`show_clock_short`},{key:`show_date`,icon:`mdi:calendar`,labelKey:`show_date_short`}],n0=[{value:`regular`,icon:`mdi:exit-run`,labelKey:`header_exit_regular`},{value:`accessible`,icon:`mdi:wheelchair-accessibility`,labelKey:`header_exit_accessible`},...il.map(e=>({value:e,icon:e,labelKey:al[e].labelKey})),{value:`none`,icon:`mdi:close-circle-outline`,labelKey:`header_exit_none`}];function r0(e,t,n){let r=[];if(!e)return[{label:t,kind:`text`,name:t}];if(e.exit&&e.exit!==`none`){let t=n0.find(t=>t.value===e.exit);r.push({label:``,icon:t?.icon??e.exit,kind:`icon`,name:t?n(t.labelKey):e.exit})}e.text&&r.push({label:e.text,kind:`text`,name:e.text});for(let t of t0)e[t.key]&&r.push({label:``,icon:t.icon,kind:`icon`,name:n(t.labelKey)});for(let t of e.extra_icons??[])r.push({label:``,icon:t,kind:`icon`,name:t});for(let t of e.chips??[])r.push({label:t,kind:`chip`,name:t});return r.length||r.push({label:t,kind:`text`,name:t}),r}function i0(e,t){let n=(e.selected===`header_left`?e.left:e.right)??{},r=e.et(`header_slot_empty`),i=(n,r)=>t.patch(e.selected,n,r);return j`
    <div class="wl-strip">
      <div class="wl-strip-bar" role="group" aria-label=${e.et(`header_bar_aria`)}>
        ${a0(`header_left`,e,t,r)}
        ${a0(`header_right`,e,t,r)}
      </div>

      <div class="wl-strip-switch">
        <span class="wl-note wl-label--grow">${e.et(`header_pick_side_hint`)}</span>
        <div class="wl-seg" role="group" aria-label=${e.et(`header_side_aria`)}>
          ${[`header_left`,`header_right`].map(n=>j`<button
              type="button"
              class="wl-seg-btn"
              aria-pressed=${e.selected===n?`true`:`false`}
              @click=${()=>t.selectSide(n)}
            >
              ${e.et(n===`header_left`?`header_left`:`header_right`)}
            </button>`)}
        </div>
      </div>

      <div class="wl-slot">
        <div class="wl-group">
          <span class="wl-label">${e.et(`exit`)}</span>
          <div class="wl-pict-grid">
            ${n0.map(t=>{let r=(n.exit??`none`)===t.value,a=e.et(t.labelKey);return j`<button
                type="button"
                class="wl-pict"
                aria-pressed=${r?`true`:`false`}
                aria-label=${a}
                title=${a}
                @click=${()=>i(`exit`,t.value)}
              >
                <ha-icon icon=${t.icon} aria-hidden="true"></ha-icon>
              </button>`})}
          </div>
        </div>

        <div class="wl-group">
          <span class="wl-label">${e.et(`text`)}</span>
          <input
            type="text"
            class="wl-text"
            maxlength=${64}
            .value=${n.text??``}
            aria-label=${e.et(`text`)}
            placeholder=${e.et(`text_placeholder`)}
            @keydown=${Y}
            @keyup=${Y}
            @keypress=${Y}
            @change=${e=>i(`text`,e.target.value.trim()||void 0)}
          />
        </div>

        <div class="wl-group">
          <span class="wl-label">${e.et(`header_amenities`)}</span>
          <div class="wl-tray">
            ${t0.map(t=>{let r=!!n[t.key],a=e.et(t.labelKey);return j`<button
                type="button"
                class="wl-tray-btn"
                aria-pressed=${r?`true`:`false`}
                aria-label=${a}
                @click=${()=>i(t.key,!r)}
              >
                <ha-icon icon=${t.icon} aria-hidden="true"></ha-icon>
                ${a}
              </button>`})}
          </div>
          ${n.show_date?j`<input
                type="text"
                class="wl-text"
                maxlength=${32}
                .value=${n.date_format??``}
                aria-label=${e.et(`date_format`)}
                placeholder=${e.et(`date_format_placeholder`)}
                @keydown=${Y}
                @keyup=${Y}
                @keypress=${Y}
                @change=${e=>i(`date_format`,e.target.value.trim()||void 0)}
              />`:N}
        </div>

        ${o0(n,e,i)}
      </div>
    </div>
  `}function a0(e,t,n,r){let i=e===`header_left`?t.left:t.right,a=t.selected===e,o=r0(i,r,t.et),s=t.et(e===`header_left`?`header_left`:`header_right`);return j`<button
    type="button"
    class=${z({"wl-zone":!0,"wl-zone--selected":a,"wl-zone--right":e===`header_right`})}
    aria-pressed=${a?`true`:`false`}
    aria-label=${`${s}: ${o.map(e=>e.name).join(`, `)}`}
    @click=${()=>n.selectSide(e)}
  >
    <span class="wl-zone-tokens">
      ${o.map(e=>j`<span
          class=${z({"wl-token":!0,"wl-token--chip":e.kind===`chip`})}
          >${e.icon?j`<ha-icon icon=${e.icon} aria-hidden="true"></ha-icon>`:e.label}</span
        >`)}
    </span>
  </button>`}function o0(e,t,n){let r=e.chips??[],i=e.extra_icons??[];return j`
    <div class="wl-group">
      <span class="wl-label"
        >${t.et(`header_chips_and_icons`).replace(`{chips}`,`6`).replace(`{icons}`,`3`)}</span
      >
      <div class="wl-tray">
        ${i.map((e,r)=>j`<span class="wl-pill">
            <ha-icon icon=${e} aria-hidden="true"></ha-icon>
            <button
              type="button"
              class="wl-pill-x"
              aria-label=${t.et(`remove_icon_aria`).replace(`{icon}`,e)}
              @click=${()=>n(`extra_icons`,s0(i,r))}
            >
              <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
            </button>
          </span>`)}
        ${r.map((e,i)=>j`<span class="wl-pill">
            ${e}
            <button
              type="button"
              class="wl-pill-x"
              aria-label=${t.et(`remove_chip_aria`).replace(`{chip}`,e)}
              @click=${()=>n(`chips`,s0(r,i))}
            >
              <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
            </button>
          </span>`)}
      </div>

      ${i.length<3?j`<ha-icon-picker
            .value=${s1(``)}
            .label=${t.et(`add_icon`)}
            @value-changed=${e=>{let t=e.detail?.value;t&&n(`extra_icons`,[...i,t].slice(0,3))}}
          ></ha-icon-picker>`:N}
      ${r.length<6?j`<input
            type="text"
            class="wl-text"
            maxlength=${16}
            aria-label=${t.et(`add_chip`)}
            placeholder=${t.et(`add_chip`)}
            @keydown=${e=>{if(Y(e),e.key!==`Enter`)return;let t=e.target,i=t.value.trim();i&&(n(`chips`,[...r,i].slice(0,6)),t.value=``)}}
            @keyup=${Y}
            @keypress=${Y}
          />`:N}
    </div>
  `}function s0(e,t){let n=e.filter((e,n)=>n!==t);return n.length?n:void 0}function c0(e){return t1({title:e.et(`section_header`),hint:e.et(`section_header_hint`)},j`
      <ha-form
        .hass=${e.hass}
        .data=${{show_header:e.showHeader}}
        .schema=${[{name:`show_header`,selector:{boolean:{}}}]}
        .computeLabel=${e.computeLabel}
        .computeHelper=${e.computeHelper}
        @value-changed=${t=>{t.stopPropagation(),e.onChange(t.detail.value)}}
      ></ha-form>
      ${e.showHeader?i0({left:e.left,right:e.right,selected:e.selected,et:e.et},{selectSide:e.selectSide,patch:(t,n,r)=>e.onChange({[t]:function(e,t,n){let r={...e,[t]:n};return n===void 0&&delete r[t],r}(e.currentSide(t),n,r)})}):N}
    `)}function l0(e){return{background:e.fill,...e.ink?{"--wl-chip-ink":e.ink}:{}}}var u0=1,d0=120,ev=0,tv=20;function nv(e,t,n){let r=/* @__PURE__ */ new Set;for(let i of e)i.direction===t&&(n&&i.line!==n||i.towards&&r.add(i.towards));return H(r)}function rv(e,t,n,r){var i;let a=function(e,t){return e?.states?.[t]?.attributes}(e,t.entity),o=!a,s=a?.stop_name||t.entity,c=a?.line_colors??{},l=rc(e),u=e=>au(e,n.lineColorOverrides,c,l,`#5b6470`),d=new Set(t.lines??[]),f=ld(a),p=d.size?H(/* @__PURE__ */ new Set([...f,...d])):f,m=id(a),h=/* @__PURE__ */ new Map;for(let e of a?.departures??[])e.line&&e.type&&!h.has(e.line)&&h.set(e.line,e.type);let g=e=>({full:n.t(e===`H`?`dir_h`:`dir_r`),short:n.t(e===`H`?`dir_h_short`:`dir_r_short`)});return j`
    <section class="wl-section">
      <header class="wl-section-header">
        ${n.total>1?j`<span class="wl-index" aria-hidden="true">${n.index}</span>`:N}
        <span class="wl-section-title">${s}</span>
      </header>
      <div class="wl-stop-body">
        ${o?function(e,t,n){return j`
    <ha-alert alert-type="error">
      ${t.t(`entity_missing`).replace(`{entity}`,e.entity)}
      ${n.remove?j`<button
            type="button"
            slot="action"
            class="wl-add"
            @click=${()=>n.remove?.(e.entity)}
          >
            ${t.et(`remove_stop`)}
          </button>`:N}
    </ha-alert>
  `}(t,n,r):N}
        ${iv(t,n,r,{lines:p,picked:d,colorOf:u,typeByLine:h})}
        ${!o&&p.length?(i={lines:p,picked:d},cd(i.lines,i.picked).length>=2?ov(t,n,r,{attrs:a,triplets:m,picked:d,lines:p,colorOf:u,dirStrings:g}):av(t,n,r,{attrs:a,triplets:m,picked:d,lines:p,dirStrings:g})):N}
        ${o?N:sv(t,n,r,{attrs:a,picked:d,colorOf:u,lines:p,dirStrings:g})}
        ${n.departures&&r.setMaxDepartures&&(n.total>1||t.max_departures!==void 0)?cv(t,s,n,n.departures,(e,t)=>r.setMaxDepartures?.(e,t)):N}
      </div>
    </section>
  `}function iv(e,t,n,r){let{lines:i,picked:a,colorOf:o,typeByLine:s}=r,c=a.size?t.et(`lines_selected`).replace(`{n}`,String(a.size)).replace(`{total}`,String(i.length)):t.et(`lines_empty_means_all`);return j`
    <div class="wl-group">
      <div class="wl-group-head">
        <span class="wl-label wl-label--grow">${t.et(`lines_label`)}</span>
        ${i.length?j`<span class="wl-note">${c}</span>`:N}
      </div>
      ${i.length?j`<div class="wl-chips">
            ${i.map(r=>{var i;let c=a.size===0||a.has(r),l=cs(s.get(r));return j`<button
                type="button"
                class="wl-chip"
                style=${B((i=o(r),{"--wl-chip-color":i.fill,...i.text?{"--wl-chip-text":i.text}:{},...i.ink?{"--wl-chip-ink":i.ink}:{}}))}
                aria-pressed=${c?`true`:`false`}
                aria-label=${t.et(c?`line_active_aria`:`line_inactive_aria`).replace(`{line}`,r)}
                @click=${()=>n.toggleLine(e.entity,r)}
              >
                ${l?j`<span class="wl-chip-mode"
                      ><ha-icon icon=${l} aria-hidden="true"></ha-icon
                    ></span>`:N}
                ${r}
              </button>`})}
          </div>`:j`<div class="wl-empty">
            <span class="wl-empty-title">${t.et(`no_lines_title`)}</span>
            <span class="wl-note">${t.et(`no_lines_hint`)}</span>
          </div>`}
    </div>
  `}function av(e,t,n,r){let{attrs:i,triplets:a,picked:o,lines:s,dirStrings:c}=r,l=cd(s,o),u=l.length===1?l[0]:void 0,d=e.direction??null,f=sd(i,u),p=f.available.has(`H`),m=f.available.has(`R`),h=f.oneWay!==null,g=d===`H`||d===null&&f.oneWay===`H`,_=d===`R`||d===null&&f.oneWay===`R`,v=d===null&&!h,y=t=>{let r={};for(let[t,n]of Object.entries(e.line_directions??{}))l.includes(t)||(r[t]=n);n.setDirections(e.entity,{direction:t,lineDirections:r})},b=e=>f.unknown||f.available.has(e)?od(nv(a,e,u),c(e)):`${c(e).short}: ${t.et(`direction_not_served`)}`,x=f.oneWay!==null&&l.length===1?t.et(`direction_note_one_way`).replace(`{line}`,l[0]??``):``;return j`
    <div class="wl-group">
      <span class="wl-label">${t.et(`direction_label`)}</span>
      <div class="wl-dirs">
        ${X({label:b(`H`),active:g,disabled:!f.unknown&&!p,title:p||f.unknown?t.t(`dir_h`):t.et(`direction_unavailable`),onClick:()=>y(`H`)})}
        ${X({label:b(`R`),active:_,disabled:!f.unknown&&!m,title:m||f.unknown?t.t(`dir_r`):t.et(`direction_unavailable`),onClick:()=>y(`R`)})}
        ${X({label:t.t(`dir_both`),active:v,disabled:h,title:h?t.et(`direction_unavailable`):t.t(`dir_both`),onClick:()=>y(null)})}
      </div>
      ${x?j`<span class="wl-note">${x}</span>`:N}
    </div>
  `}function X(e){return j`<button
    type="button"
    class=${z({"wl-dir":!0,"wl-dir--compact":!!e.compact})}
    aria-pressed=${e.active?`true`:`false`}
    aria-disabled=${e.disabled?`true`:`false`}
    aria-label=${e.ariaLabel??e.label}
    title=${e.title}
    @click=${t=>{e.disabled?t.preventDefault():e.onClick()}}
  >
    ${e.icon?j`<ha-icon icon=${e.icon} aria-hidden="true"></ha-icon>`:e.label}
  </button>`}function ov(e,t,n,r){let{attrs:i,triplets:a,picked:o,lines:s,colorOf:c,dirStrings:l}=r,u=cd(s,o),d=e.line_directions??{},f=e.direction??null,p=e=>d[e]??f,m=(t,r)=>{let i={};for(let e of u){let n=e===t?r:p(e);n&&(i[e]=n)}for(let[e,t]of Object.entries(d))u.includes(e)||(i[e]=t);n.setDirections(e.entity,{direction:null,lineDirections:i})};return j`
    <div class="wl-group">
      <span class="wl-label">${t.et(`direction_label`)}</span>
      ${u.map(e=>{let n=sd(i,e),r=p(e),o=n.available.has(`H`),s=n.available.has(`R`),u=n.oneWay!==null,d=n.unknown,f=n=>t.et(`per_line_direction_aria`).replace(`{line}`,e).replace(`{direction}`,n===null?t.t(`dir_both`):od(nv(a,n,e),l(n)));return j`
          <div class="wl-override-row">
            <span class="wl-badge" style=${B(l0(c(e)))}
              >${e}</span
            >
            <div class="wl-dirs">
              ${X({label:l(`H`).short,active:r===`H`||r===null&&n.oneWay===`H`,disabled:!d&&!o,compact:!0,title:nv(a,`H`,e).join(` / `)||t.t(`dir_h`),ariaLabel:f(`H`),onClick:()=>m(e,`H`)})}
              ${X({label:l(`R`).short,active:r===`R`||r===null&&n.oneWay===`R`,disabled:!d&&!s,compact:!0,title:nv(a,`R`,e).join(` / `)||t.t(`dir_r`),ariaLabel:f(`R`),onClick:()=>m(e,`R`)})}
              ${X({label:``,icon:`mdi:swap-horizontal`,active:r===null&&!u,disabled:u,compact:!0,title:t.t(`dir_both`),ariaLabel:f(null),onClick:()=>m(e,null)})}
            </div>
          </div>
        `})}
    </div>
  `}function sv(e,t,n,r){let{attrs:i,picked:a,colorOf:o,lines:s,dirStrings:c}=r,l=tf(i,{lines:s,picked:a,lineDirections:e.line_directions??{},stopDirection:e.direction??null});return l.length?j`
    <div class="wl-group wl-divide">
      <div class="wl-group-head">
        <span class="wl-label wl-label--grow">${t.et(`section_walk_time`)}</span>
        <span class="wl-note">${t.et(`walk_time_unit`)}</span>
      </div>
      <span class="wl-note">${t.et(`walk_time_hint`)}</span>
      <div class="wl-walk-list">
        ${l.map(r=>{let i=rd(r.line,r.direction),a=e.walk_times?.[i],s=r.termini.length?r.termini.join(` / `):r.direction===`H`||r.direction===`R`?c(r.direction).full:``,l=t.et(`walk_time_aria`).replace(`{line}`,r.line).replace(`{towards}`,s),u=t=>{let r=(a??0)+t;n.setWalkTime(e.entity,i,r<u0?null:Math.min(d0,r))};return j`
            <div class="wl-walk-row">
              <span class="wl-badge" style=${B(l0(o(r.line)))}
                >${r.line}</span
              >
              <span
                class="wl-walk-dest"
                title=${r.termini.length>1?t.et(`walk_time_branching_hint`):s}
                >→ ${s}</span
              >
              <span class="wl-stepper">
                <button
                  type="button"
                  class="wl-step-btn"
                  ?disabled=${a===void 0}
                  aria-label=${t.et(`walk_time_less_aria`).replace(`{line}`,r.line)}
                  @click=${()=>u(-1)}
                >
                  <ha-icon icon="mdi:minus" aria-hidden="true"></ha-icon>
                </button>
                <input
                  type="number"
                  class="wl-step-value"
                  min=${u0}
                  max=${d0}
                  step="1"
                  inputmode="numeric"
                  placeholder=${t.et(`walk_time_placeholder`)}
                  aria-label=${l}
                  .value=${s1(a===void 0?``:String(a))}
                  @keydown=${Y}
                  @keyup=${Y}
                  @keypress=${Y}
                  @change=${t=>n.setWalkTime(e.entity,i,c1(t.target.value,`${e.entity}/${i}`))}
                />
                <button
                  type="button"
                  class="wl-step-btn"
                  ?disabled=${(a??0)>=d0}
                  aria-label=${t.et(`walk_time_more_aria`).replace(`{line}`,r.line)}
                  @click=${()=>u(1)}
                >
                  <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>
                </button>
              </span>
            </div>
          `})}
      </div>
    </div>
  `:N}function cv(e,t,n,r,i){let a=e.max_departures,o=a??r.cardValue,s=r.disabledNote!==void 0,c=e=>n.et(e).replace(`{stop}`,t).replace(`{n}`,String(r.cardValue)),l=r.disabledNote??c(a===void 0?`stop_departures_inherit`:a===0?`stop_departures_zero`:`stop_departures_own`),u=t=>{let n=t===null?null:Math.max(ev,Math.min(tv,t));i(e.entity,n===r.cardValue?null:n)},d=`wl-cap-note-${n.index}`;return j`
    <div class="wl-group wl-divide">
      <div class="wl-cap-row">
        <span class="wl-label wl-label--grow">${n.et(`stop_departures_label`)}</span>
        <button
          type="button"
          class=${z({"wl-icon-btn":!0,"wl-cap-reset--idle":a===void 0})}
          aria-label=${c(`stop_departures_reset_aria`)}
          title=${c(`stop_departures_reset_aria`)}
          ?disabled=${s}
          @click=${()=>u(null)}
        >
          <ha-icon icon="mdi:restore" aria-hidden="true"></ha-icon>
        </button>
        <span class="wl-stepper">
          <button
            type="button"
            class="wl-step-btn"
            ?disabled=${s||o<=ev}
            aria-label=${c(`stop_departures_less_aria`)}
            @click=${()=>u(o-1)}
          >
            <ha-icon icon="mdi:minus" aria-hidden="true"></ha-icon>
          </button>
          <input
            type="number"
            class="wl-step-value"
            min=${ev}
            max=${tv}
            step="1"
            inputmode="numeric"
            placeholder=${String(r.cardValue)}
            aria-label=${c(`stop_departures_aria`)}
            aria-describedby=${d}
            ?disabled=${s}
            .value=${s1(a===void 0?``:String(a))}
            @keydown=${Y}
            @keyup=${Y}
            @keypress=${Y}
            @change=${e=>{let t=e.target.value.trim(),n=t===``?NaN:Number(t);u(Number.isFinite(n)?Math.round(n):null)}}
          />
          <button
            type="button"
            class="wl-step-btn"
            ?disabled=${s||o>=tv}
            aria-label=${c(`stop_departures_more_aria`)}
            @click=${()=>u(o+1)}
          >
            <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>
          </button>
        </span>
      </div>
      <span class="wl-note" id=${d}>${l}</span>
    </div>
  `}function lv(e){let t=e.stops.map(e=>e.entity),n=t=>({index:t,total:e.stops.length,lineColorOverrides:e.lineColorOverrides,t:e.t,et:e.et,departures:e.departures});return j`
    <ha-form
      .hass=${e.hass}
      .data=${{entities:t}}
      .schema=${[{name:`entities`,required:!0,selector:{entity:{multiple:!0,include_entities:cu(e.hass,t)}}}]}
      .computeLabel=${e.computeLabel}
      .computeHelper=${e.computeHelper}
      @value-changed=${e.onEntitiesChanged}
    ></ha-form>
    ${e.stops.map((t,r)=>rv(e.hass,t,n(r+1),e.callbacks))}
  `}function Z(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var uv=class extends I{constructor(...e){super(...e),this._tab=`stops`,this._headerSide=`header_left`,this._stopsTabLabel=`tab_stops`,this._computeLabel=e=>d1(this.hass,this._i18n,e.name),this._computeHelper=e=>e0(this._i18n,e.name,this._config&&this._helperOverrides(this._config))}setConfig(e){this._config=this._normalise(e)}shouldUpdate(e){if(!this._config)return!1;if(e.has(`_config`)||e.has(`_tab`)||e.has(`_headerSide`))return!0;let t=e.get(`hass`);if(!t||!this.hass||t.language!==this.hass.language)return!0;let n=this._watchedEntities(this._config);return n.length===0||n.some(e=>t.states[e]!==this.hass.states[e])}get _i18n(){return u_(this._namespace,this.hass?.language)}_commit(e){this._config=e,es(this,`config-changed`,{config:e})}_patch(e){this._config&&this._commit(this._normalise({...this._config,...e}))}get _form(){return{hass:this.hass,computeLabel:this._computeLabel,computeHelper:this._computeHelper,onChange:e=>this._patch(e)}}render(){let e=this._config;if(!e)return N;let{et:t}=this._i18n;return j`
      <div class="wl-editor">
        ${d_([{key:`stops`,label:t(this._stopsTabLabel)},{key:`display`,label:t(`tab_display`)},{key:`tweaks`,label:t(`tab_tweaks`)}],this._tab,e=>{this._tab=e})}
        ${e1(this._tab,this._renderTab(this._tab,e))}
      </div>
    `}_renderTab(e,t){switch(e){case`stops`:return this._renderStops(t);case`display`:return this._renderDisplay(t);case`tweaks`:return this._renderTweaks(t)}}_renderStationBand(e,t){let{et:n}=this._i18n;return j`
      ${c0({...this._form,showHeader:e.show_header,left:e.header_left,right:e.header_right,selected:this._headerSide,et:n,currentSide:e=>this._config?.[e],selectSide:e=>{this._headerSide=e}})}
      ${n1({...this._form,title:n(`section_station`),data:{show_station_name:e.show_station_name,station_bg:e.station_bg},schema:[{name:`show_station_name`,selector:{boolean:{}}},{name:`station_bg`,selector:{select:{mode:`dropdown`,options:t}}}]})}
    `}static{this.styles=[l_,c_]}};Z([cn({attribute:!1})],uv.prototype,`hass`,void 0),Z([L()],uv.prototype,`_config`,void 0),Z([L()],uv.prototype,`_tab`,void 0),Z([L()],uv.prototype,`_headerSide`,void 0);var dv=class extends uv{constructor(...e){super(...e),this._onEntitiesChanged=e=>{e.stopPropagation(),this._config&&this._patch({entities:u1(this._config.entities,e.detail.value.entities)})}}_watchedEntities(e){return e.entities.map(e=>e.entity)}_lineColorOverrides(e){return{}}_departureCap(e){}_renderStops(e){let{t,et:n}=this._i18n;return lv({hass:this.hass,stops:e.entities,lineColorOverrides:this._lineColorOverrides(e),departures:this._departureCap(e),t,et:n,computeLabel:this._computeLabel,computeHelper:this._computeHelper,onEntitiesChanged:this._onEntitiesChanged,callbacks:l1(()=>this._config?.entities,e=>{this._config&&this._commit({...this._config,entities:e})})})}},ey={metro:`mode_metro`,sbahn:`mode_sbahn`,tram:`mode_tram`,badner:`mode_badner`,bus:`mode_bus`,night:`mode_night`},ty=(e,t,n,r)=>`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 44" fill="none" stroke="${t}" stroke-width="1.5">${e.replaceAll(`FILL2`,r).replaceAll(`FILL`,n)}</svg>`)}`,ny=`<rect x="14" y="4" width="44" height="16" rx="3" fill="FILL"/><rect x="14" y="24" width="44" height="16" rx="3" fill="FILL2"/><path d="M19 12h14M19 32h14"/>`,ry=`<rect x="14" y="10" width="44" height="30" rx="3" fill="FILL"/><path d="M14 10h14V4h14v6" fill="FILL2"/><path d="M19 22h20M19 30h14"/>`,iy={stacked:{src:ty(ny,`#5b6470`,`#d4e9f2`,`#b7d9e8`),src_dark:ty(ny,`#a9b1b8`,`#1f3f4c`,`#2a5869`)},tabs:{src:ty(ry,`#5b6470`,`#d4e9f2`,`#b7d9e8`),src_dark:ty(ry,`#a9b1b8`,`#1f3f4c`,`#2a5869`)}},ay=e=>e.entities.filter(e=>e.max_departures!==void 0).length,oy=e=>e.entities.filter(t=>t.max_departures!==void 0&&t.max_departures!==e.max_departures).length,sy=(e,t)=>t===0?null:t===1?e(`summary_stop_differs`):e(`summary_stops_differ`).replace(`{n}`,String(t)),cy=e=>e.filter(e=>!!e).join(` · `),ly=class extends dv{constructor(...e){super(...e),this._namespace=`modern`}_normalise(e){return ru(e)}_lineColorOverrides(e){return e.line_colors}_helperOverrides(e){let{et:t}=this._i18n;return{...e.show_accessibility?{}:{accessibility_only:t(`accessibility_only_requires`)},...e.show_delay?{}:{show_delay_colors:t(`show_delay_colors_requires`)},...e.show_stops_ahead?{}:{show_stop_times:t(`show_stop_times_requires`)},...e.entities.length>=2?{}:{layout:t(`layout_requires`)},...ay(e)?{max_departures:t(`max_departures_helper_overrides`)}:{}}}_departureCap(e){let{et:t}=this._i18n;return{cardValue:e.max_departures,disabledNote:e.show_departures?void 0:t(`stop_departures_requires`)}}_layoutSummary(e){let{et:t}=this._i18n,n=e.show_departures&&e.max_departures>0;return cy([e.hide_header?t(`summary_header_off`):null,e.show_hero_metric?t(`summary_hero`):null,n?e.max_departures===1?t(`summary_departure_one`):t(`summary_departures`).replace(`{n}`,String(e.max_departures)):t(`summary_no_list`),e.show_departures?sy(t,oy(e)):null,e.show_stops_ahead?t(`summary_stops_ahead`):null])}_transfersSummary(e){let{et:t}=this._i18n,n=e.stops_ahead_modes.length;return e.show_stops_ahead?n===U.length?t(`summary_all_modes`):n===0?t(`summary_no_modes`):t(`summary_some_modes`).replace(`{n}`,String(n)).replace(`{total}`,String(U.length)):t(`summary_off`)}_rowSummary(e){let{et:t}=this._i18n;return cy([e.show_platform?t(`summary_platform`):null,e.show_accessibility?t(e.accessibility_only?`summary_step_free_only`:`summary_step_free`):null,e.show_cooling?t(`summary_cooling`):null,e.show_type_icon?t(`summary_type_icon`):null])||t(`summary_row_bare`)}_disruptionsSummary(e){let{et:t}=this._i18n;return cy([e.show_traffic_info?t(`summary_alerts`):null,e.show_elevator_info?t(`summary_elevators`):null,e.show_escalator_info?t(`summary_escalators`):null,e.show_delay?t(e.show_delay_colors?`summary_delays_colored`:`summary_delays`):null])||t(`summary_off`)}_colorsSummary(e){let{et:t}=this._i18n,n=Object.keys(e.line_colors).length;return n?t(`summary_colors_changed`).replace(`{n}`,String(n)):t(`summary_colors_official`)}_renderDisplay(e){let{et:t}=this._i18n;return j`
      ${n1({...this._form,title:t(`section_layout`),hint:this._layoutSummary(e),data:{layout:e.layout,max_departures:e.max_departures,hide_header:e.hide_header,show_hero_metric:e.show_hero_metric,show_departures:e.show_departures,show_departure_time:e.show_departure_time,show_stops_ahead:e.show_stops_ahead,show_stop_times:e.show_stop_times,show_qr_button:e.show_qr_button},schema:[{name:`layout`,disabled:e.entities.length<2,selector:{select:{mode:`box`,options:[{value:`stacked`,label:t(`layout_stacked`),description:t(`layout_stacked_description`),image:iy.stacked},{value:`tabs`,label:t(`layout_tabs`),description:t(`layout_tabs_description`),image:iy.tabs}]}}},{name:`max_departures`,selector:{number:{min:0,max:20,step:1,mode:`slider`}}},{name:`hide_header`,selector:{boolean:{}}},{name:`show_hero_metric`,selector:{boolean:{}}},{name:`show_departures`,selector:{boolean:{}}},{name:`show_departure_time`,selector:{boolean:{}}},{name:`show_stops_ahead`,selector:{boolean:{}}},{name:`show_stop_times`,disabled:!e.show_stops_ahead,selector:{boolean:{}}},{name:`show_qr_button`,selector:{boolean:{}}}]})}
      ${this._renderTransferModes(e)}
      ${n1({...this._form,title:t(`section_departure_row`),hint:this._rowSummary(e),data:{show_platform:e.show_platform,show_accessibility:e.show_accessibility,accessibility_only:e.accessibility_only,show_cooling:e.show_cooling,show_type_icon:e.show_type_icon},schema:[{name:`show_platform`,selector:{boolean:{}}},{name:`show_accessibility`,selector:{boolean:{}}},{name:`accessibility_only`,disabled:!e.show_accessibility,selector:{boolean:{}}},{name:`show_cooling`,selector:{boolean:{}}},{name:`show_type_icon`,selector:{boolean:{}}}]})}
      ${n1({...this._form,title:t(`section_disruptions`),hint:this._disruptionsSummary(e),data:{show_traffic_info:e.show_traffic_info,show_elevator_info:e.show_elevator_info,show_escalator_info:e.show_escalator_info,show_delay:e.show_delay,show_delay_colors:e.show_delay_colors},schema:[{name:`show_traffic_info`,selector:{boolean:{}}},{name:`show_elevator_info`,selector:{boolean:{}}},{name:`show_escalator_info`,selector:{boolean:{}}},{name:`show_delay`,selector:{boolean:{}}},{name:`show_delay_colors`,disabled:!e.show_delay,selector:{boolean:{}}}]})}
    `}_renderTransferModes(e){let{et:t}=this._i18n,n=!e.show_stops_ahead,r=new Set(e.stops_ahead_modes);return t1({title:t(`section_transfers`),hint:this._transfersSummary(e)},j`<div class="wl-group">
        <span class="wl-note">
          ${t(n?`transfer_modes_requires`:`transfer_modes_hint`)}
        </span>
        <div class="wl-chips">
          ${U.map(e=>{let i=r.has(e),a=t(ey[e]);return j`<button
              type="button"
              class="wl-chip"
              aria-pressed=${i?`true`:`false`}
              aria-disabled=${n?`true`:`false`}
              aria-label=${t(i?`mode_shown_aria`:`mode_hidden_aria`).replace(`{mode}`,a)}
              @click=${t=>{n?t.preventDefault():this._toggleTransferMode(e)}}
            >
              <span class="wl-chip-mode"
                ><ha-icon icon=${us[e]} aria-hidden="true"></ha-icon
              ></span>
              ${a}
            </button>`})}
        </div>
      </div>`)}_toggleTransferMode(e){let t=this._config;if(!t)return;let n=t.stops_ahead_modes.includes(e)?t.stops_ahead_modes.filter(t=>t!==e):[...t.stops_ahead_modes,e];this._patch({stops_ahead_modes:n})}_renderTweaks(e){let{et:t}=this._i18n;return j`
      ${this._renderColors(e)}
      ${n1({...this._form,title:t(`section_footer`),hint:t(e.hide_attribution?`summary_credit_hidden`:`summary_credit_shown`),data:{hide_attribution:e.hide_attribution},schema:[{name:`hide_attribution`,selector:{boolean:{}}}]})}
    `}_renderColors(e){let{et:t}=this._i18n,n=e.entities.map(e=>e.entity),r=ud(this.hass,n),i=td(this.hass,n);return t1({title:t(`section_colors`),hint:this._colorsSummary(e)},r.length?j`<div class="wl-group">
            <span class="wl-note">${t(`colors_hint`)}</span>
            ${r.map(n=>{let r=au(n,e.line_colors,i,rc(this.hass),`#888888`),a=r.fill,o=a.startsWith(`#`)?a:`#888888`,s=!!e.line_colors[n.toUpperCase()],c=t(`pick_color_for_line`).replace(`{line}`,n);return j`
                <div class="wl-color-row">
                  <span
                    class="wl-badge"
                    style=${B({background:a,...r.ink?{"--wl-chip-ink":r.ink}:{}})}
                    aria-hidden="true"
                    >${n}</span
                  >
                  <label class="wl-color-field" title=${c}>
                    <span
                      class="wl-swatch"
                      style=${B({background:o})}
                      aria-hidden="true"
                    ></span>
                    <span class="wl-color-hex">${o.toUpperCase()}</span>
                    <input
                      type="color"
                      class="wl-color-input"
                      .value=${o}
                      aria-label=${c}
                      @input=${e=>this._setLineColor(n,e.target.value)}
                      @change=${e=>this._setLineColor(n,e.target.value)}
                    />
                  </label>
                  ${s?j`<button
                        type="button"
                        class="wl-icon-btn"
                        aria-label=${t(`reset_color_aria`).replace(`{line}`,n)}
                        title=${t(`reset_color`)}
                        @click=${()=>this._resetLineColor(n)}
                      >
                        <ha-icon icon="mdi:restore" aria-hidden="true"></ha-icon>
                      </button>`:N}
                </div>
              `})}
          </div>`:j`<div class="wl-empty">
            <span class="wl-empty-title">${t(`no_lines_title`)}</span>
            <span class="wl-note">${t(`colors_empty_hint`)}</span>
          </div>`)}_setLineColor(e,t){this._config&&this._commit({...this._config,line_colors:{...this._config.line_colors,[e.toUpperCase()]:t}})}_resetLineColor(e){if(!this._config)return;let t={...this._config.line_colors};delete t[e.toUpperCase()],this._commit({...this._config,line_colors:t})}};ly=Z([an(`wiener-linien-austria-card-editor`)],ly);var Q;{let e=window;e.customCards=e.customCards??[],e.customCards.some(e=>e.type===`wiener-linien-austria-card`)||e.customCards.push({type:`wiener-linien-austria-card`,name:`Wiener Linien Austria`,description:function(e){let t;try{let e=window.localStorage?.getItem(`selectedLanguage`);t=e?JSON.parse(e):void 0}catch{t=void 0}let n=document.documentElement.lang||t||navigator.language||void 0;return ri(`common.picker.${e}`,{hassLanguage:n})}(`picker_modern`),preview:!0,getEntitySuggestion:(e,t)=>function(e,t){let n=e?.entities?.[t];return t.startsWith(`sensor.`)&&n?.platform===`wiener_linien_austria`&&n.translation_key===`stop`}(e,t)?{config:{type:`custom:wiener-linien-austria-card`,entities:[t]}}:null})}var uy=56;function dy(e){return e===`ptMetro`||e===`ptTrainS`?`platform_short_rail`:`platform_short_bus`}var e2=/* @__PURE__ */ new Map;function t2(e){let t=e2.get(e);return t||(t=new Intl.DateTimeFormat(`en-GB`,{timeZone:e,hour:`2-digit`,minute:`2-digit`,hour12:!1}),e2.set(e,t)),t}var n2={up:{icon:`mdi:escalator-up`,label:`escalator_up`},down:{icon:`mdi:escalator-down`,label:`escalator_down`},both:{icon:`mdi:escalator`,label:`escalator_both`},unknown:{icon:`mdi:escalator`,label:`escalator`}},$=class extends I{static{Q=this}constructor(...e){super(...e),this.preview=!1,this._activeTab=0,this._tabEdges={start:!1,end:!1},this._tabResize=null,this._observedTabs=null,this._expandedTraffic=/* @__PURE__ */ new Set,this._expandedElevator=/* @__PURE__ */ new Set,this._expandedRows=/* @__PURE__ */ new Set,this._expandedTransfers=/* @__PURE__ */ new Set,this._expandedNotices=/* @__PURE__ */ new Set,this._runTimes=/* @__PURE__ */ new Map,this._runTimesInFlight=/* @__PURE__ */ new Set,this._runTimeWants=[],this._debugTraffic=[],this._debugElevator=[],this._debugEscalator=[],this._qrOpenFor=null,this._devPaletteOpen=!1,this._resolvedStopsMemo=null,this._nightlineHourMemo=null,this._measureTabs=()=>{let e=this._observedTabs;if(!e)return;let t=ah(e.scrollLeft,e.clientWidth,e.scrollWidth);(t.start!==this._tabEdges.start||t.end!==this._tabEdges.end)&&(this._tabEdges=t)},this._devTogglePalette=()=>{this._devPaletteOpen=!this._devPaletteOpen},this._devTrafficVariant=0,this._devElevatorVariant=0,this._devTestTraffic=()=>{let e=this._resolveStops(),t=[];for(let n of e)for(let e of this._attrs(n.entity).departures??[])e.line&&e.towards&&t.push(e);let n=this._randomFrom(t),r=n?.line||`U?`,i=n?.towards||`Unbekannt`,a=/* @__PURE__ */ new Date,o=Q.DEV_TRAFFIC_SHAPES,s=o[this._devTrafficVariant%o.length];this._devTrafficVariant+=1;let c=s.html(r,i);this._debugTraffic=[...this._debugTraffic,{name:`DEBUG-T-${Date.now()}`,title:`${r}: ${s.label}`,description:c.replace(/<[^>]+>/g,` `).replace(/\s+/g,` `).trim(),description_html:c,location:`Debug-Stelle`,related_lines:[r],time_start:(/* @__PURE__ */ new Date(a.getTime()-18e5)).toISOString(),time_end:new Date(a.getTime()+108e5).toISOString(),time_created:(/* @__PURE__ */ new Date(a.getTime()-18e5)).toISOString(),time_last_update:a.toISOString(),status:`active`}]},this._devTestElevator=()=>{let e=this._resolveStops(),t=this._randomFrom(e);if(!t)return;let n=this._attrs(t.entity),r=n.stop_name||t.entity,i=n.departures??[],a=this._randomFrom(i),o=a?.line||``,s=a?.towards||`Unbekannt`,c=/* @__PURE__ */ new Date,l=[{description:`${o||`U3`} Mittelbahnsteig - Zwischengeschoss Zugang ${r} - Ausgang ${r}`,reason:`Aufzug ist wegen Bauarbeiten bis 03.08.2026 außer Betrieb!`},{description:`${o||`U6`} Bahnsteig Richtung ${s} - Ausgang ${r}`,reason:`An der Instandsetzung wird bereits gearbeitet.`},{description:`Ausgang ${r}`,reason:`Der Aufzug steht aus nicht näher bekannter Ursache still.`}],u=l[this._devElevatorVariant%l.length];this._devElevatorVariant+=1,this._debugElevator=[...this._debugElevator,{__debug_entity:t.entity,name:`DEBUG-E-${Date.now()}`,station:r,description:u.description,reason:u.reason,status:`außer Betrieb`,related_lines:o?[o]:[],time_start:(/* @__PURE__ */ new Date(c.getTime()-27e5)).toISOString(),time_end:new Date(c.getTime()+144e5).toISOString()}]},this._devEscalatorVariant=0,this._devTestEscalator=()=>{let e=this._randomFrom(this._resolveStops());if(!e)return;let t=this._attrs(e.entity).stop_name||e.entity,n=Date.now(),r=36e5,i=[{direction:`up`,description:`Fahrtreppe fährt in Aufwärtsrichtung vom Bahnsteig an die Oberfläche Ausgang ${t}.`,reason:`An der Instandsetzung wird bereits gearbeitet.`,startIn:-36e5},{direction:`both`,description:`Diese Anlage wird betriebsabhängig auf- oder abwärts geschaltet.
Fahrtreppe fährt in Auf/Abwärtsrichtung vom Bahnsteig in das Zwischengeschoß.`,reason:`FAHRTREPPENERNEUERUNG Voraussichtlich bis 21.12.2026 außer Betrieb!`,startIn:-36e5},{direction:`down`,description:`Fahrtreppe fährt in Abwärtsrichtung vom Zwischengeschoß zum Bahnsteig.`,reason:`Geplante Wartung wird durchgeführt.`,startIn:30*r}],a=i[this._devEscalatorVariant%i.length];this._devEscalatorVariant+=1,this._debugEscalator=[...this._debugEscalator,{__debug_entity:e.entity,name:`DEBUG-F-${n}`,station:t,direction:a.direction,description:a.description,reason:a.reason,status:`außer Betrieb`,time_start:new Date(n+a.startIn).toISOString(),time_end:new Date(n+a.startIn+4*r).toISOString()}]},this._devClear=()=>{this._debugTraffic=[],this._debugElevator=[],this._debugEscalator=[],this._devPaletteOpen=!1}}setConfig(e){if(!e||typeof e!=`object`)throw Error(`wiener-linien-austria-card: config must be an object`);let t=Array.isArray(e.entities),n=typeof e.entity==`string`;if(!t&&!n)throw Error(`wiener-linien-austria-card: 'entities' (array) or legacy 'entity' (string) is required`);let r=ru(e);if((Array.isArray(e.entities)?e.entities.length:+!!n)>0&&r.entities.length===0)throw Error("wiener-linien-austria-card: every configured entity was rejected (must start with `sensor.`) — see browser console for per-entry details");this._config=r,this._expandedRows=/* @__PURE__ */ new Set,this._expandedTraffic=/* @__PURE__ */ new Set,this._expandedElevator=/* @__PURE__ */ new Set,this._expandedTransfers=/* @__PURE__ */ new Set,this._expandedNotices=/* @__PURE__ */ new Set,this._qrOpenFor=null,this._activeTab=0,this._debugTraffic=[],this._debugElevator=[],this._debugEscalator=[]}getCardSize(){let e=this._config?.entities.length??1;return Math.min(12,3+e*3)}get _fixedHeight(){return ts(this.layout,this._config,this.getGridOptions().rows)}getGridOptions(){return{columns:12,rows:`auto`,min_columns:6,min_rows:3}}static getConfigElement(){return document.createElement(`wiener-linien-austria-card-editor`)}static getStubConfig(e,t=[]){let n=su(e,t);return{entities:n?[n]:[],max_departures:6}}connectedCallback(){super.connectedCallback(),sr()}willUpdate(e){if(this._resolvedStopsMemo=null,this._nightlineHourMemo=null,this._runTimeWants=[],this._config&&(e.has(`_config`)||e.has(`hass`))){let e=this._resolveStops();e.length&&this._activeTab>=e.length&&(this._activeTab=0),this._qrOpenFor&&(new Set(e.map(e=>e.entity)).has(this._qrOpenFor)||(this._qrOpenFor=null))}}disconnectedCallback(){super.disconnectedCallback(),this._tabResize?.disconnect(),this._tabResize=null,this._observedTabs=null}updated(e){if(this._syncTabStrip(e),this._requestRunTimes(),!e.has(`_qrOpenFor`)&&!e.has(`hass`)&&!e.has(`_config`)||!this._qrOpenFor)return;let t=this.renderRoot.querySelector(`.qr-panel.expanded .qr-canvas`);if(!t)return;let n=t.getAttribute(`data-qr-text`)??``,r=t.getAttribute(`data-qr-rendered-for`)??``;n&&n!==r&&(this._renderTintedQr(t),t.setAttribute(`data-qr-rendered-for`,n))}_renderTintedQr(e){let t=e.closest(`.station`),n=t&&getComputedStyle(t).getPropertyValue(`--wl-accent`).trim()||`#000`;for(;e.firstChild;)e.removeChild(e.firstChild);rr.render({text:e.getAttribute(`data-qr-text`)??``,radius:0,ecLevel:`H`,fill:n,background:`#fff`,size:220},e);let r=e.querySelector(`canvas`);if(!(r instanceof HTMLCanvasElement)){console.error(`[wiener-linien-austria-card] QR canvas unavailable`);return}let i=r.getContext(`2d`);if(!i){console.error(`[wiener-linien-austria-card] QR canvas unavailable`);return}let a=rh(e.getAttribute(`data-qr-icon`)??`mdi:bus-stop`),o=r.width,s=r.height,c=Math.round(o*.22),l=Math.round((o-c)/2),u=Math.round((s-c)/2),d=Math.round(c*.18),f=l-d,p=u-d,m=c+d*2,h=Math.round(c*.2);i.fillStyle=`#fff`,typeof i.roundRect==`function`?(i.beginPath(),i.roundRect(f,p,m,m,h),i.fill()):i.fillRect(f,p,m,m),i.save(),i.translate(l,u),i.scale(c/24,c/24),i.fillStyle=n,i.fill(new Path2D(a)),i.restore()}shouldUpdate(e){return this._config?ns(e,this.hass,()=>(this._config?.entities??[]).map(e=>e.entity)):!1}_lang(){return this.hass?.language?.startsWith(`de`)?`de`:`en`}_t(e,t){return ri(`modern.${e}`,{hassLanguage:this.hass?.language},t)}_resolveStops(){if(this._resolvedStopsMemo!==null)return this._resolvedStopsMemo;let e=this._computeResolvedStops();return this._resolvedStopsMemo=e,e}_computeResolvedStops(){return(this._config?.entities??[]).filter(e=>this.hass?.states?.[e.entity])}_attrs(e){return this.hass?.states?.[e]?.attributes??{}}_versionBanner(){return uo(this.hass,{domain:lr,version:cr,name:`Wiener Linien Austria`,preview:this.preview})}render(){if(!this._config)return N;if(!this.hass)return j`<ha-card><div class="wrap"></div></ha-card>`;let e=this._fixedHeight,t=this._config,n=this._resolveStops(),r=uu(this.hass,t.entities),i=t.layout===`tabs`&&n.length>=2,a=t.hide_attribution?``:n.map(e=>this._attrs(e.entity).attribution).find(e=>typeof e==`string`&&e.length>0)||`Datenquelle: Wiener Linien (data.wien.gv.at), CC BY 4.0`;return j`
      <ha-card class=${e?`fixed-height`:``}>
        ${this._versionBanner()}
        ${i?this._renderTabs(n,this._activeTab):N}
        <div class="wrap">
          ${this._renderMissing(r)}
          ${t.show_traffic_info?this._renderTrafficBanner(this._bannerStops(n,i)):N}
          ${n.length||!r.length?this._renderBody(n,i):N}
          ${this._renderFooter(a)}
        </div>
      </ha-card>
    `}_renderFooter(e){let t=this._isDevMode();return!e&&!t?N:j`
      ${e?j`<div class="foot">
            <span class="timestamp">${e}</span>
          </div>`:N}
      ${t?this._renderDevModePanel():N}
    `}_bannerStops(e,t){return!t||!e.length?e:[e[this._activeTab]??e[0]]}_renderBody(e,t){if(!e.length)return this._renderEmpty();if(t){let t=e[this._activeTab]??e[0];return j`${this._renderStop(t,this._activeTab)}`}return j`${e.map(e=>this._renderStop(e))}`}_renderMissing(e){return e.length?j`${e.map(e=>j`<ha-alert alert-type="warning">${this._t(`entity_missing`,{entity:e})}</ha-alert>`)}`:N}_renderEmpty(){let e=ou(this.hass).length?`no_entities_picked`:`no_entities_available`;return j`<div class="empty" role="status" aria-live="polite">${this._t(e)}</div>`}_renderTabs(e,t){let n=this._tabEdges,r=e=>j`<button
      type="button"
      class=${z({"tab-scroll":!0,[`tab-scroll--${e}`]:!0,visible:n[e]})}
      tabindex="-1"
      aria-hidden="true"
      @click=${()=>this._scrollTabs(e)}
    >
      <ha-icon icon=${e===`start`?`mdi:chevron-left`:`mdi:chevron-right`}></ha-icon>
    </button>`;return j`
      <div class="tabbar">
        <div
          class=${z({"tabs-viewport":!0,"fade-start":n.start,"fade-end":n.end})}
        >
        ${r(`start`)}
        <div class="tabs" role="tablist" @scroll=${this._measureTabs}>
        ${e.map((n,r)=>{let i=this._attrs(n.entity),a=i.stop_name||i.friendly_name||n.entity,o={tab:!0,active:r===t},s=r===t;return j`<button
            type="button"
            role="tab"
            id=${`wl-tab-${r}`}
            aria-controls=${`wl-tabpanel-${r}`}
            class=${z(o)}
            aria-selected=${s?`true`:`false`}
            tabindex=${s?`0`:`-1`}
            title=${a}
            @click=${()=>this._setActiveTab(r)}
            @keydown=${t=>this._onTabKeydown(t,r,e.length)}
          >${a}</button>`})}
        </div>
        ${r(`end`)}
        </div>
        ${this._renderTabActions(e,t)}
      </div>
    `}_renderTabActions(e,t){if(!this._config.hide_header)return N;let n=e[t]??e[0];if(!n)return N;let r=this._attrs(n.entity),i=r.stop_name||r.friendly_name||n.entity,a=af(i,r.latitude,r.longitude),o=this._stopGeoUri(i,r.latitude,r.longitude),s=this._config.show_qr_button,c=s&&o!==null;return!a&&!c?N:j`<div
      class=${z({"tab-actions":!0,reserved:s})}
    >
      ${this._renderStopActions(n.entity,i,a,c)}
    </div>`}_setActiveTab(e){if(!Number.isFinite(e))return;let t=this._resolveStops(),n=Math.max(0,Math.min(t.length-1,Math.floor(e)));if(n===this._activeTab)return;let r=t[this._activeTab]?.entity,i=t[n]?.entity;r&&i&&this._qrOpenFor===r&&(this._qrOpenFor=i),this._activeTab=n}_syncTabStrip(e){let t=this.renderRoot.querySelector(`.tabs`),n=t!==this._observedTabs;n&&(this._tabResize?.disconnect(),this._observedTabs=t,t&&typeof ResizeObserver<`u`&&(this._tabResize??=new ResizeObserver(()=>this._measureTabs()),this._tabResize.observe(t))),t&&(this._measureTabs(),n||e.has(`_activeTab`))&&this._revealActiveTab(t,!n)}_revealActiveTab(e,t){if(getComputedStyle(e).direction===`rtl`)return;let n=e.querySelectorAll(`[role="tab"]`)[this._activeTab];if(!n)return;let r=oh(n.offsetLeft,n.offsetWidth,e.scrollLeft,e.clientWidth,e.scrollWidth,uy);r!==null&&e.scrollTo({left:r,behavior:t?this._scrollBehavior():`auto`})}_scrollTabs(e){let t=this._observedTabs;if(!t)return;let n=getComputedStyle(t).direction===`rtl`,r=e===`start`!==n,i=sh(t.clientWidth);t.scrollBy({left:r?-i:i,behavior:this._scrollBehavior()})}_scrollBehavior(){return window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches?`auto`:`smooth`}_onTabKeydown(e,t,n){let r=t;switch(e.key){case`ArrowRight`:r=(t+1)%n;break;case`ArrowLeft`:r=(t-1+n)%n;break;case`Home`:r=0;break;case`End`:r=n-1;break;default:return}e.preventDefault(),this._setActiveTab(r),this.updateComplete.then(()=>{(this.shadowRoot?.querySelectorAll(`.tabs [role="tab"]`))?.[r]?.focus()}).catch(e=>{console.warn(`[wiener-linien-austria-card] tab focus skipped`,e)})}_renderStopHeader(e,t,n,r,i,a,o){return j`<header class="head">
      <span class="icon-tile" aria-hidden="true">
        <ha-icon icon=${i}></ha-icon>
      </span>
      <div class="title-block">
        <h3 class="title">${V(t,e.entity)}</h3>
        ${r?.line?j`<p class="subtitle">${V(r.towards)}</p>`:N}
      </div>
      ${a||o?j`<div class="head-actions">
            ${this._renderStopActions(e.entity,n,a,o)}
          </div>`:N}
    </header>`}_renderStopActions(e,t,n,r){let i=this._t(`open_in_maps`),a=this._t(`qr_open`);return j`
      ${r?j`<button
            type="button"
            class=${z({"icon-action":!0,"qr-toggle":!0,expanded:this._qrOpenFor===e})}
            title=${a}
            aria-label="${a}: ${t}"
            aria-expanded=${this._qrOpenFor===e?`true`:`false`}
            aria-controls="wl-qr-${nf(e)}"
            @click=${()=>this._toggleQrFor(e)}
          ><ha-icon icon="mdi:qrcode" aria-hidden="true"></ha-icon></button>`:N}
      ${n?j`<a
            class="icon-action"
            href=${n}
            target="_blank"
            rel="noopener noreferrer"
            title=${i}
            aria-label="${i}: ${t}"
          ><ha-icon icon="mdi:map-marker" aria-hidden="true"></ha-icon></a>`:N}
    `}_renderStopHero(e,t,n,r){return j`<div class="hero-host">
      <div class="hero">
        <div class="hero-time" aria-live="polite" aria-atomic="true">
          <span class="hero-min">${n}</span>
          ${r?j`<span class="hero-unit">${r}</span>`:N}
        </div>
        ${t.flatMap(t=>[this._renderHeroEntry(t,e.entity),this._renderHeroPanelForEntry(t,e.entity)])}
      </div>
    </div>`}_renderStop(e,t){let n=this._attrs(e.entity),r=n.stop_name||n.friendly_name,i=r||e.entity,a=dd(Array.isArray(n.departures)?n.departures:[],{...e,accessibility_only:this._config.accessibility_only}),o=this._outagesFor(e,n),s=af(i,n.latitude,n.longitude),c=this._stopGeoUri(i,n.latitude,n.longitude),l=this._config.show_qr_button&&c!==null,u=!this._config.hide_header||t!==void 0,d=e.max_departures??this._config.max_departures,{heroGroup:f,heroLead:p,rows:m}=s_(a,{showHeroMetric:this._config.show_hero_metric,maxDepartures:d}),h=typeof n.stale_departures==`number`?n.stale_departures:0,g=ed(this.hass,e.entity),_=p?iu(p.line||``,this._config.line_colors,g):`var(--primary-color)`,v=ls(p?.type),y=p&&Number.isFinite(p.countdown)?p.countdown:null,b=y===null?`—`:y<=0?this._t(`now`):String(y),x=y!==null&&y>0?this._t(`min`):``,S=tl(_,this._colorScheme()),C=t!==void 0;return j`
      <section
        class="station"
        style="--wl-accent: ${_};${S?` --wl-accent-text: ${S};`:``}"
        id=${C?`wl-tabpanel-${t}`:N}
        role=${C?`tabpanel`:N}
        aria-labelledby=${C?`wl-tab-${t}`:N}
        tabindex=${C?`0`:N}
        aria-label=${i}
      >
        ${this._config.hide_header?N:this._renderStopHeader(e,r,i,p,v,s,l)}
        ${l&&c&&u?this._renderQrPanel(e.entity,i,c,v,this._qrOpenFor===e.entity):N}

        ${this._config.show_hero_metric&&p?this._renderStopHero(e,f,b,x):N}
        ${o.length?this._renderOutages(o):N}
        ${this._config.show_departures&&d>0?m.length?j`${n.connection_lost_since?j`<div class="stale-note" role="status" aria-live="polite">
                      ${this._t(`connection_lost_partial`,{time:J(n.connection_lost_since,this._lang())})}
                    </div>`:N}${h>0?j`<div class="stale-note" role="status" aria-live="polite">
                      ${this._t(`stale_feed_partial`)}
                    </div>`:N}
                <ul
                  class="dep-list"
                  role=${m.some(e=>ef(this._config.show_stops_ahead,e))?`group`:`list`}
                  aria-label=${this._t(`departures_list`)}
                >
                  ${m.map((t,n)=>this._renderRow(t,e.entity,n))}
                </ul>`:this._renderEmptyState(e.entity,n,h):N}
      </section>
    `}_renderEmptyState(e,t,n){if(lu(this.hass,e))return j`<div class="empty stale" role="status" aria-live="polite">
        <div class="empty-title">${this._t(`unavailable`)}</div>
        <div class="empty-detail">${this._t(`unavailable_detail`)}</div>
      </div>`;if(n>0){let e=t.stale_since?J(t.stale_since,this._lang()):``;return j`<div class="empty stale" role="status" aria-live="polite">
        <div class="empty-title">${this._t(`stale_feed`)}</div>
        <div class="empty-detail">${this._t(`stale_feed_detail`)}</div>
        ${e?j`<div class="empty-meta">
              ${this._t(`stale_feed_since`,{time:e})}
            </div>`:N}
      </div>`}return j`<div class="empty" role="status" aria-live="polite">
      ${this._t(t.server_time?`betriebsschluss`:`loading`)}
    </div>`}_outagesFor(e,t){let n=this._config,r=Date.now(),i=(t,n,i)=>[...Array.isArray(t)?t:[],...n.filter(t=>t.__debug_entity===e.entity)].map(e=>({info:e,kind:i,planned:uh(e.time_start,r)})),a=[...n.show_elevator_info?i(t.elevator_info,this._debugElevator,`elevator`):[],...n.show_escalator_info?i(t.escalator_info,this._debugEscalator,`escalator`):[]];return a.sort((e,t)=>(e.planned??0)-(t.planned??0)),a}_renderOutages(e){return j`
      <div class="alert-list">
        ${e.map(e=>this._renderOutage(e))}
      </div>
    `}_renderOutage({info:e,kind:t,planned:n}){let r=e.description||e.station||``,i=t===`escalator`?ap(r):null,a=i?n2[e.direction??`unknown`]:null,o=a?this._t(a.label):``,s=this._renderOutageDetail(e,i?.notes??[]),c=s!==N,l=`${t}:${e.name}`,u=this._expandedElevator.has(l);return j`
      <div
        class=${z({alert:!0,expanded:u,planned:n!==null,"no-detail":!c})}
        role=${c?`button`:`group`}
        tabindex=${c?`0`:`-1`}
        aria-expanded=${c?u?`true`:`false`:N}
        aria-label=${[o,i?i.where:r].filter(Boolean).join(`, `)}
        @click=${()=>c&&this._toggleElevator(l)}
        @keydown=${e=>this._onExpanderKeydown(e,c,()=>this._toggleElevator(l))}
      >
        <ha-icon icon=${a?a.icon:`mdi:elevator-passenger-off`} aria-hidden="true"></ha-icon>
        <div class="alert-body">
          <div class="alert-summary">
            <div class="alert-title">
              ${i?this._renderEscalatorTitle(o,i.where):this._renderLiftPath(r)}
            </div>
            ${n===null?N:j`<div class="alert-meta outage-planned">
                    <ha-icon icon="mdi:calendar-clock" aria-hidden="true"></ha-icon>
                    <span>${this._t(`outage_planned`,{time:J(e.time_start,this._lang())})}</span>
                  </div>`}
          </div>
          ${s}
        </div>
        ${c?j`<ha-icon class="alert-chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>`:N}
      </div>
    `}_renderEscalatorTitle(e,t){return j`<span>${e}</span>${t?j` <span lang="de" class="outage-where">${t}</span>`:N}`}_renderLiftPath(e){return j`<span lang="de" class="lift-path"
      >${op(e).map((e,t)=>j`${t?j`<span class="lift-path-sep" aria-hidden="true">›</span><wbr />`:N}<span>${e}</span>`)}</span
    >`}_renderOutageDetail(e,t){let n=e.reason||``,r=J(e.time_end,this._lang());return!n&&!r&&!t.length?N:j`<div class="alert-detail">
      <div class="alert-detail-inner">
        ${t.length?j`<div class="alert-desc" lang="de">
                ${t.map(e=>j`<p>${e}</p>`)}
              </div>`:N}
        ${n?j`<div class="alert-desc lift-reason">
                <ha-icon icon=${rp(n)} aria-hidden="true"></ha-icon>
                <span lang="de">${n}</span>
              </div>`:N}
        ${r?j`<div class="alert-meta">
                <span>${this._t(`elevator_until`)} ${r}</span>
              </div>`:N}
      </div>
    </div>`}_toggleElevator(e){this._expandedElevator=rf(this._expandedElevator,e)}_onExpanderKeydown(e,t,n){t&&(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),n())}_renderTrafficBanner(e){let t=/* @__PURE__ */ new Set,n=[];for(let r of e)for(let e of this._attrs(r.entity).traffic_info??[])t.has(e.name)||(t.add(e.name),n.push(e));for(let e of this._debugTraffic)t.has(e.name)||(t.add(e.name),n.push(e));if(!n.length)return N;let r=td(this.hass,this._config.entities.map(e=>e.entity));return j`
      <div class="alert-list">
        ${n.map(e=>this._renderTrafficItem(e,r))}
      </div>
    `}_renderTrafficNotice(e){return j`
      <div class="alert-desc" lang="de">
        ${(e.blocks.reduce((e,t)=>t.kind===`heading`?e+1:e,0)>1?e.blocks:e.blocks.filter(e=>e.kind!==`heading`)).map(e=>e.kind===`heading`?j`<p class="alert-desc-heading">${e.text}</p>`:j`<p>${e.text}</p>`)}
        ${e.facts.length?j`<dl class="alert-facts">
              ${e.facts.map(e=>j`<div class="alert-fact">
                  <dt>
                    <ha-icon icon=${e.icon} aria-hidden="true"></ha-icon>${e.label}
                  </dt>
                  <dd>${e.value}</dd>
                </div>`)}
            </dl>`:N}
      </div>
    `}_renderTrafficItem(e,t){let n=this._config.line_colors,r=Array.isArray(e.related_lines)?e.related_lines:[],i=Array.isArray(e.inferred_lines)?e.inferred_lines:[],a=r.length?r:i,o=im(e.description_html||e.description||``,e.title,e.reason),s=o.blocks.length>0||o.facts.length>0,c=J(e.time_end,this._lang()),l=J(e.time_last_update,this._lang()),u=J(e.time_created,this._lang()),d=l&&l!==u?l:``,f=!!(e.location||c||d),p=s||f,m=this._expandedTraffic.has(e.name),h={alert:!0,expanded:m,"no-detail":!p},g=e.title||this._t(`traffic_label`);return j`
      <div
        class=${z(h)}
        role=${p?`button`:`group`}
        tabindex=${p?`0`:`-1`}
        aria-expanded=${p?m?`true`:`false`:N}
        aria-label=${g}
        @click=${()=>p&&this._toggleTraffic(e.name)}
        @keydown=${t=>this._onExpanderKeydown(t,p,()=>this._toggleTraffic(e.name))}
      >
        <ha-icon icon="mdi:alert-octagon" aria-hidden="true"></ha-icon>
        <div class="alert-body">
          <div class="alert-summary">
            ${a.length?j`<div class="alert-lines">
                  ${a.map(e=>j`<span
                      class="alert-line-badge"
                      style=${B(q(e,n,t))}
                    >${e}</span>`)}
                </div>`:N}
            <!-- The badges above already name the lines, so the title drops
                 the line list it repeats (see trimTitleLinePrefix). -->
            <div class="alert-title">
              ${e.title?V(lm(e.title,a)):this._t(`traffic_label`)}
            </div>
          </div>
          ${p?j`<div class="alert-detail">
                <div class="alert-detail-inner">
                  ${s?this._renderTrafficNotice(o):N}
                  ${f?j`<div class="alert-meta">
                        ${e.location?j`<span class="alert-location-chip">
                              <ha-icon icon="mdi:map-marker" aria-hidden="true"></ha-icon>${V(e.location)}
                            </span>`:N}
                        ${c?j`<span>${this._t(`traffic_until`)} ${c}</span>`:N}
                        ${d?j`<span>${this._t(`traffic_updated`)} ${d}</span>`:N}
                      </div>`:N}
                </div>
              </div>`:N}
        </div>
        ${p?j`<ha-icon class="alert-chevron" icon="mdi:chevron-down" aria-hidden="true"></ha-icon>`:N}
      </div>
    `}_toggleTraffic(e){this._expandedTraffic=rf(this._expandedTraffic,e)}_expandState(e,t,n){let r=ef(this._config.show_stops_ahead,e),i=this._rowKey(e,t),a=r&&this._expandedRows.has(i),o=this._panelId(e,t,n),s=a?`stops_ahead_aria_hide`:`stops_ahead_aria_show`;return{hasStopsAhead:r,rowKey:i,expanded:a,panelId:o,ariaLabel:r?this._t(s,{line:e.line||`?`,towards:e.towards||``}):``}}_renderStopsAheadInner(e,t,n,r,i){let a=this._config.line_colors,o=ed(this.hass,r),s=e.map(e=>i?i.eta(e.name):void 0),c=this._config.show_delay&&s.some(e=>e?.planned!==void 0);return j`
      <ol
        class="stops-ahead"
        style=${B({"--stops-ahead-line":iu(t,a,o)})}
      >
        ${e.map((e,t)=>this._renderStopAhead(e,t,n,a,o,s[t],c,i?.skip(e.name)??null,i?.notice(e.name)??null))}
      </ol>
    `}_stopTimes(e,t,n){if(!this._config.show_stop_times)return null;let r=this.hass?.states[t]?.attributes?.diva,{line:i}=e,a=e.route_direction??e.direction;if(typeof r!=`number`||!i||a!==`H`&&a!==`R`)return null;n&&this._runTimeWants.push({diva:r,line:i,direction:a});let o=this._runTimes.get(r),s=tg(i,a),c=o?.runTimes[s];if(o&&!c)return null;let l=o?.noStop[s],u=o?.calling[s],d=Date.now(),f=t=>n_(e,c?.[t],l?.[t],u?.[t],d),p=o?.notices[s];return{eta:t=>lg(e,f(t).minutes,d),skip:e=>f(e).skip,notice:e=>p?.[e]??null}}_requestRunTimes(){if(!this._runTimeWants.length||!this.hass?.callWS)return;let e=Date.now();for(let{diva:t,line:n,direction:r}of this._runTimeWants)!this._runTimesInFlight.has(t)&&ng(this._runTimes.get(t),tg(n,r),e)&&this._fetchRunTimes(t,n,r);this._runTimeWants=[]}async _fetchRunTimes(e,t,n){let r=tg(t,n),i;this._runTimesInFlight.add(e);try{let a=await this.hass.callWS({type:`wiener_linien_austria/run_times`,diva:e,line:t,direction:n});i=ig(this._runTimes.get(e),r,a,Date.now())}catch(t){console.warn(`[wiener-linien-austria-card] run times unavailable for stop`,e,t),i=ag(this._runTimes.get(e),r,Date.now())}this._runTimesInFlight.delete(e),this._runTimes=new Map(this._runTimes).set(e,i)}_renderHeroEntry(e,t){let n=q(e.line||``,this._config.line_colors,ed(this.hass,t)),r=this._config.show_type_icon?cs(e.type):null,{hasStopsAhead:i,rowKey:a,expanded:o,panelId:s,ariaLabel:c}=this._expandState(e,t,`hero`),l=this._departureTime(e),u={"hero-entry":!0,expandable:i,expanded:o},d=e.line||`?`;return j`
      <div
        class=${z(u)}
        style=${i?`--stops-ahead-line: ${n.background};`:N}
        role=${i?`button`:N}
        tabindex=${i?`0`:N}
        aria-expanded=${i?o?`true`:`false`:N}
        aria-controls=${i?s:N}
        aria-label=${i?this._expanderLabel(c,[l?.label]):N}
        @click=${()=>i&&this._toggleRow(a)}
        @keydown=${e=>this._onExpanderKeydown(e,i,()=>this._toggleRow(a))}
      >
        <span
          class="line-badge"
          style=${B(n)}
        >${d}</span>
        ${r?j`<ha-icon
              class="type-icon"
              icon=${r}
              aria-hidden="true"
            ></ha-icon>`:N}
        <span class="hero-label">
          <span class="hero-direction">${V(e.towards)}</span>
          ${this._renderHeroBadges(e)}
        </span>
        ${this._renderDepartureTime(l,`hero`)}
        ${i?j`<ha-icon
              class="hero-chevron"
              icon="mdi:chevron-down"
              aria-hidden="true"
            ></ha-icon>`:N}
      </div>
    `}_departureTime(e){let t=this._config;if(!t.show_departure_time)return null;let n=lg(e,0,Date.now());if(!n)return null;let r=t.show_delay&&n.planned!==void 0,i=r?this._t(`stop_time_late`,{time:n.planned.clock,n:n.planned.late}):``;return{eta:n,struck:r,label:[`${this._t(`departure_time_title`)} ${n.clock}`,i].filter(Boolean).join(`, `)}}_expanderLabel(e,t){return[e,...t].filter(Boolean).join(` · `)}_renderDepartureTime(e,t){if(!e)return N;let{eta:n,struck:r,label:i}=e;return j`<span class=${`dep-time dep-time--${t}`}>
      ${r&&t===`hero`?j`<s class="dep-time-planned" aria-hidden="true">${n.planned.clock}</s>`:N}
      <time
        class=${z({"dep-time-clock":!0,late:r&&this._config.show_delay_colors})}
        datetime=${n.iso}
        title=${i}
        aria-hidden="true"
        >${n.clock}</time
      >
      <span class="sr-only">${i}</span>
    </span>`}_renderHeroBadges(e){let t=this._config,n=t.show_platform&&e.platform?e.platform:null,r=(e,t,n)=>j`<span
      class=${e}
      role="img"
      aria-label=${t}
      title=${t}
    >
      <ha-icon icon=${n} aria-hidden="true"></ha-icon>
    </span>`;return j`
      ${n?j`<span class="hero-platform"
            >${this._t(dy(e.type))} ${n}</span
          >`:N}
      ${e.timetable?j`<span class="hero-timetable" title=${this._t(`timetable_title`)}>
            <ha-icon icon="mdi:calendar-clock" aria-hidden="true"></ha-icon>
            ${this._t(`timetable_only`)}
          </span>`:N}
      ${t.show_accessibility&&e.barrier_free===!0?r(`hero-a11y`,this._t(`barrier_free_title`),`mdi:wheelchair-accessibility`):t.show_accessibility&&e.barrier_free===!1?r(`hero-a11y-no`,this._t(`not_barrier_free_title`),`mdi:wheelchair-accessibility`):N}
      ${e.cooling&&t.show_cooling?r(`hero-cooling`,this._t(`cooling_title`),`mdi:snowflake`):N}
    `}_renderHeroPanelForEntry(e,t){let{hasStopsAhead:n,rowKey:r,expanded:i,panelId:a}=this._expandState(e,t,`hero`);return n?this._renderStopsAheadPanel(`hero`,e.stops_ahead,a,i,e.line||`?`,r,t,e):N}_renderStopsAheadPanel(e,t,n,r,i,a,o,s){let c=e===`hero`?`hero-detail`:`dep-row-detail`,l=z({[c]:!0,expanded:r}),u=r?`false`:`true`,d=j`
      <div class="${c}-inner">
        ${this._renderStopsAheadInner(t,i,a,o,this._stopTimes(s,o,r))}
      </div>
    `;return e===`hero`?j`<div
          class=${l}
          id=${n}
          role="region"
          aria-hidden=${u}
          ?inert=${!r}
        >
          ${d}
        </div>`:j`<li class=${l} id=${n} role="region" aria-hidden=${u} ?inert=${!r}>
          ${d}
        </li>`}_colorScheme(){return rc(this.hass)}_rowAccentText(e){let t=this._colorScheme();return t===void 0?null:tl(e,t)??`var(--primary-text-color)`}_renderRow(e,t,n=0){let r=this._config.line_colors,i=ed(this.hass,t),a=e.line||`?`,o=q(a,r,i),{countdown:s,signedDelay:c,cdState:l,hasFlags:u,platform:d}=dh(e,{showDelayColors:this._config.show_delay_colors,showAccessibility:this._config.show_accessibility,showCooling:this._config.show_cooling,showPlatform:this._config.show_platform}),f=this._config.show_accessibility,p=this._config.show_cooling,m=s===null?`—`:s<=0?this._t(`now`):`${s} ${this._t(`min`)}`,h=this._config.show_delay&&c!==null&&c>=1?c===1?this._t(`delay_singular`):this._t(`delay_plural`,{n:c}):``,g=l===`now`?this._rowAccentText(o.background):null,_=this._config.show_type_icon?cs(e.type):null,{hasStopsAhead:v,rowKey:y,expanded:b,panelId:x,ariaLabel:S}=this._expandState(e,t,`row`),C=this._departureTime(e),w=j`
      <li
        class=${z({"dep-row":!0,expandable:v,expanded:b})}
        style=${`--row-i: ${n};${g?` --wl-accent-text: ${g};`:``}${v?` --stops-ahead-line: ${o.background};`:``}`}
        role=${v?`button`:N}
        tabindex=${v?`0`:N}
        aria-expanded=${v?b?`true`:`false`:N}
        aria-controls=${v?x:N}
        aria-label=${v?this._expanderLabel(S,[m,h,C?.label]):N}
        @click=${()=>v&&this._toggleRow(y)}
        @keydown=${e=>this._onExpanderKeydown(e,v,()=>this._toggleRow(y))}
      >
        <div class="line-badge" style=${B(o)}>${a}</div>
        <div class="towards">
          ${_?j`<ha-icon class="type-icon" icon=${_} aria-hidden="true"></ha-icon>`:N}
          <div class="towards-rows">
            <span class="towards-name">${V(e.towards)}</span>${h?j`<span class="delay">${h}</span>`:N}${e.timetable?j`<span class="timetable-note" title=${this._t(`timetable_title`)}
                  ><ha-icon icon="mdi:calendar-clock" aria-hidden="true"></ha-icon
                  >${this._t(`timetable_only`)}</span
                >`:N}
          </div>
        </div>
        ${d||u?j`<span class="row-end">
              ${d?j`<span class="row-platform"
                    >${this._t(dy(e.type))} ${d}</span
                  >`:N}
              ${u?j`<span class="row-flags">
                    ${e.traffic_jam?j`<ha-icon
                          class="disturbance"
                          icon="mdi:alert-circle"
                          role="img"
                          aria-label=${this._t(`disturbance_title`)}
                          title=${this._t(`disturbance_title`)}
                        ></ha-icon>`:N}
                    ${f&&e.barrier_free===!0?j`<ha-icon
                          class="a11y"
                          icon="mdi:wheelchair-accessibility"
                          role="img"
                          aria-label=${this._t(`barrier_free_title`)}
                          title=${this._t(`barrier_free_title`)}
                        ></ha-icon>`:f&&e.barrier_free===!1?j`<span
                            class="a11y-no"
                            role="img"
                            aria-label=${this._t(`not_barrier_free_title`)}
                            title=${this._t(`not_barrier_free_title`)}
                          >
                            <ha-icon icon="mdi:wheelchair-accessibility" aria-hidden="true"></ha-icon>
                          </span>`:N}
                    ${p&&e.cooling?j`<ha-icon
                          class="cooling"
                          icon="mdi:snowflake"
                          role="img"
                          aria-label=${this._t(`cooling_title`)}
                          title=${this._t(`cooling_title`)}
                        ></ha-icon>`:N}
                  </span>`:N}
            </span>`:j`<span></span>`}
        <!-- Conditional spread avoids classMap({ "": true }) when cdState is "". -->
        ${C?j`<div class="row-time">
              <div class=${z({countdown:!0,...l?{[l]:!0}:{}})}>${m}</div>
              ${this._renderDepartureTime(C,`row`)}
            </div>`:j`<div class=${z({countdown:!0,...l?{[l]:!0}:{}})}>${m}</div>`}
        ${v?j`<ha-icon
              class="row-chevron"
              icon="mdi:chevron-down"
              aria-hidden="true"
            ></ha-icon>`:N}
      </li>
    `;return v?[w,this._renderStopsAheadPanel(`row`,e.stops_ahead,x,b,a,y,t,e)]:w}_renderStopAhead(e,t,n,r,i,a,o=!1,s=null,c=null){let l=this._config.stops_ahead_modes,u=s?[]:(e.lines??[]).filter(e=>l.includes(ec(e))),d=this._isNightlineHour(),f=[],p=[];for(let e of u)/^[US]\d/.test(e)||d&&/^N\d/.test(e)?f.push(e):p.push(e);let m=this._transferKey(n,t),h=this._expandedTransfers.has(m),g=s&&c?.text?sm(c.text):null,_=!!g&&(g.paras.length>0||g.facts.length>0),v=_&&this._expandedNotices.has(m),y=`wl-stop-notice-${m.replace(/[^\w-]/g,`_`)}`,b={"stops-ahead-stop":!0,terminus:!!e.is_terminus,skipped:!!s,"transfers-expanded":h,"notice-expanded":v,timed:!1},x=s?s.next?this._t(`stop_skipped_until_time`,{time:t_(s.next)}):s.until?this._t(`stop_skipped_until`,{date:a_(s.until,this._lang(),Date.now())}):this._t(`stop_skipped`):``,S=f.length?j`<span class="stops-ahead-metros">
          ${f.map(e=>j`<span
              class="stops-ahead-line-chip"
              style=${B(q(e,r,i))}
              >${e}</span
            >`)}
        </span>`:N,C=p.length?j`<button
          type="button"
          class="stops-ahead-other-toggle"
          aria-expanded=${h?`true`:`false`}
          aria-label=${this._t(h?`stops_ahead_other_hide`:`stops_ahead_other_show`,{count:p.length,stop:e.name})}
          @click=${e=>{e.stopPropagation(),this._toggleTransfers(m)}}
        >
          <span class="stops-ahead-other-count">+${p.length}</span>
          <ha-icon icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
        </button>`:N,w=p.length&&h?j`<div class="stops-ahead-others">
            ${p.map(e=>j`<span
                class="stops-ahead-line-chip stops-ahead-line-chip--other"
                style=${B(q(e,r,i))}
                >${e}</span
              >`)}
          </div>`:N,ee=p.length>0,T=a?.planned?this._t(`stop_time_late`,{time:a.planned.clock,n:a.planned.late}):``,E=a?[`${this._t(`stop_time_title`)} ${a.clock}`,T].filter(Boolean).join(`, `):``,D=a?j`<time
          class=${z({"stops-ahead-time":!0,late:!!a.planned&&this._config.show_delay_colors})}
          datetime=${a.iso}
          title=${E}
          >${a.clock}</time
        >`:N;b.timed=a!==void 0;let O=a===void 0?N:a===null?j`<span
              class=${z({"stops-ahead-time":!0,"stops-ahead-time--pair":o})}
              aria-hidden="true"
            ></span>`:o&&a.planned?j`<span class="stops-ahead-times">
                <s class="stops-ahead-time stops-ahead-time--planned" aria-hidden="true"
                  >${a.planned.clock}</s
                >
                ${D}
                <span class="sr-only">${T}</span>
              </span>`:D;return j`
      <li class=${z(b)}>
        <div
          class=${z({"stops-ahead-row":!0,expandable:ee})}
          @click=${ee?e=>{e.stopPropagation(),this._toggleTransfers(m)}:N}
        >
          <span class="stops-ahead-dot" aria-hidden="true"></span>
          ${O}
          <span class="stops-ahead-name">${V(e.name)}</span>
          ${s?_?j`<button
                    type="button"
                    class="stops-ahead-skip stops-ahead-skip--more"
                    aria-expanded=${v?`true`:`false`}
                    aria-controls=${y}
                    @click=${e=>{e.stopPropagation(),this._expandedNotices=rf(this._expandedNotices,m)}}
                  >
                    <span>${x}</span>
                    <span class="sr-only">, ${this._t(`stop_notice`)}</span>
                    <ha-icon icon="mdi:information-outline" aria-hidden="true"></ha-icon>
                  </button>`:j`<span class="stops-ahead-skip">${x}</span>`:N}
          ${S} ${C}
        </div>
        ${w}
        ${v&&g?this._renderStopNotice(g,y):N}
      </li>
    `}_renderStopNotice(e,t){return j`
      <div class="stops-ahead-notice" id=${t} lang="de">
        <p class="sr-only" lang=${this._lang()}>${this._t(`stop_notice`)}</p>
        ${e.heading?j`<p class="stops-ahead-notice-heading">${e.heading}</p>`:N}
        ${e.paras.map(e=>j`<p>${e}</p>`)}
        ${e.facts.length?j`<dl class="stops-ahead-notice-facts">
                ${e.facts.map(e=>j`<div class="alert-fact">
                    <dt>${e.label}</dt>
                    <dd>${e.value}</dd>
                  </div>`)}
              </dl>`:N}
      </div>
    `}_toggleTransfers(e){this._expandedTransfers=rf(this._expandedTransfers,e)}_isNightlineHour(){if(this._nightlineHourMemo!==null)return this._nightlineHourMemo;let e=t2(`Europe/Vienna`).formatToParts(/* @__PURE__ */ new Date),t=Number(e.find(e=>e.type===`hour`)?.value??`0`),n=Number(e.find(e=>e.type===`minute`)?.value??`0`),r=t*60+n,i=r>=1435||r<=315;return this._nightlineHourMemo=i,i}_rowKey(e,t){let n=e.time_planned??`cd${e.countdown}`;return`${t}|${e.line}|${e.direction}|${e.towards??``}|${n}`}_panelId(e,t,n){let r=nf(t),i=n===`hero`?`wl-hero-stopsahead`:`wl-stopsahead`,a=(e.time_planned??`cd${e.countdown}`).replace(/[^a-z0-9_-]/gi,`_`);return`${i}-${r}-${e.line}-${e.direction}-${a}`}_toggleRow(e){this._expandedRows=rf(this._expandedRows,e)}_transferKey(e,t){return`${e}|${t}`}_stopGeoUri(e,t,n){return typeof t!=`number`||typeof n!=`number`?null:`geo:${t},${n}?q=${t},${n}${e?`(${encodeURIComponent(e)})`:``}`}_toggleQrFor(e){this._qrOpenFor=this._qrOpenFor===e?null:e}_renderQrPanel(e,t,n,r,i){let a=`wl-qr-${nf(e)}`,o=this._t(`qr_dialog_title`),s=this._t(`qr_dialog_hint`);return j`
      <div
        class=${z({"qr-panel":!0,expanded:i})}
        id=${a}
        role="region"
        aria-hidden=${i?`false`:`true`}
        aria-label="${o}: ${t}"
      >
        <div class="qr-panel-inner">
          <div
            class="qr-panel-body"
            role="button"
            tabindex=${i?`0`:`-1`}
            aria-label=${this._t(`qr_dialog_close`)}
            @click=${()=>this._toggleQrFor(e)}
            @keydown=${t=>this._onExpanderKeydown(t,!0,()=>this._toggleQrFor(e))}
          >
            <div
              class="qr-canvas"
              role="img"
              aria-label="${o}: ${t}"
              data-qr-text=${n}
              data-qr-icon=${r}
            ></div>
            <p class="qr-panel-hint">${s}</p>
          </div>
        </div>
      </div>
    `}_isDevMode(){try{if((window.location.search||``).includes(`wl_debug=1`)||window.localStorage?.getItem(`wl_debug`)===`1`)return!0}catch(e){console.warn(`[wiener-linien-austria-card] dev-mode probe failed (SSR/restricted ctx?)`,e)}return!1}_renderDevModePanel(){return this._isDevMode()?j`
      <div class="dev-strip">
        <span class="dev-strip-label">${this._t(`devmode_title`)}</span>
        <button type="button" @click=${this._devTestTraffic}>${this._t(`devmode_traffic_btn`)}</button>
        <button type="button" @click=${this._devTestElevator}>${this._t(`devmode_elevator_btn`)}</button>
        <button type="button" @click=${this._devTestEscalator}>${this._t(`devmode_escalator_btn`)}</button>
        <button
          type="button"
          aria-expanded=${this._devPaletteOpen?`true`:`false`}
          @click=${this._devTogglePalette}
        >
          ${this._t(`devmode_colors_btn`)}
        </button>
        <button type="button" class="dev-strip-clear" @click=${this._devClear}>
          ${this._t(`devmode_clear_btn`)}
        </button>
      </div>
      ${this._devPaletteOpen?this._renderDevPalette():N}
    `:N}static{this.DEV_GROUNDS={dark:`#1c1c1c`,light:`#ffffff`}}static{this.DEV_SURFACES=[{label:`hero`,ratio:.12},{label:`row`,ratio:.06}]}static{this.DEV_PALETTE=[{label:`U1`,hex:`#E3000F`},{label:`U2`,hex:`#A862A4`},{label:`U3`,hex:`#EF7C00`},{label:`U4`,hex:`#319F49`},{label:`U6`,hex:`#9D6830`},{label:`Tram`,hex:`#C00808`},{label:`Bus`,hex:`#0A295D`},{label:`Nightline`,hex:ur},{label:`Badner Bahn`,hex:`#000000`},{label:`Weiß`,hex:`#FFFFFF`}]}_devPaletteEntries(){let e=Q.DEV_PALETTE.map(e=>({...e,live:!1})),t=new Set(e.map(e=>e.hex.toUpperCase())),n=td(this.hass,(this._config?.entities??[]).map(e=>e.entity));for(let[r,i]of Object.entries(n)){if(!i?.bg)continue;let n=`#${i.bg}`.toUpperCase();t.has(n)||(t.add(n),e.push({label:r,hex:n,live:!0}))}return e}_renderDevPalette(){return j`
      <div class="dev-palette">
        ${this._devPaletteEntries().map(e=>this._renderDevPaletteRow(e))}
      </div>
    `}_renderDevPaletteRow(e){return j`
      <div class="dev-pal-row">
        <div class="dev-pal-id">
          <span class="dev-pal-badge" style="background: ${e.hex};">${e.label}</span>
          <code>${e.hex.toUpperCase()}${e.live?` ·live`:``}</code>
        </div>
        ${[`dark`,`light`].map(t=>{let n=tl(e.hex,t),r=Q.DEV_GROUNDS[t];return j`
            <div class="dev-pal-scheme" style="background: ${r};">
              <span class="dev-pal-scheme-label">${t}</span>
              ${Q.DEV_SURFACES.map(t=>{let i=el(e.hex,r,t.ratio)??r,a=n?dc(n,i):null,o=a!==null&&a>=4.5;return j`
                  <div class="dev-pal-chip" style="background: ${i};">
                    <span
                      class="dev-pal-word"
                      style=${n?`color: ${n};`:N}
                      >${this._t(`now`)}</span
                    >
                    <span class="dev-pal-ratio ${o?`pass`:`fail`}">
                      ${a===null?`—`:a.toFixed(2)}
                    </span>
                    <span class="dev-pal-surface">${t.label}</span>
                  </div>
                `})}
              <code class="dev-pal-out">${(n??`—`).toUpperCase()}</code>
            </div>
          `})}
      </div>
    `}_randomFrom(e){return e.length===0?null:e[Math.floor(Math.random()*e.length)]}static{this.DEV_TRAFFIC_SHAPES=[{label:`Bauarbeiten`,html:(e,t)=>`<p>Die Linie ${e} fährt derzeit nicht Richtung ${t}.</p><p><br></p><p>Weichen Sie ersatzweise auf die Linien E3, 46 und 49 aus.</p><p><br></p><p>Voraussichtliche Dauer: 31. August.</p><p><br></p><p>Grund: Bauarbeiten im Bereich zwischen Westbahnhof U und Hütteldorfer Straße U.</p>`},{label:`Run-on (ungetrennt)`,html:e=>`<p>Linie ${e}:Betrieb nur zwischen Schottentor U und Dornbach. Weichen Sie ersatzweise auf die Linie 43A aus.Voraussichtliche Dauer: 31.07.2026.Grund: Gleisbauarbeiten im Bereich Dornbacher Straße.</p>`},{label:`Mehrere Linien`,html:e=>`<p>Linie ${e}:</p><p>Kein Betrieb zwischen Lerchenfelder Straße und Franz-Josefs-Bahnhof S.</p><p>Betrieb zwischen Westbahnhof S U und Lerchenfelder Straße.</p><p>Linie 12:</p><p>Betrieb nur zwischen Hillerstraße und Franz-Josefs-Bahnhof S.</p><p>Linien 40, 41, 42:</p><p>Kein Betrieb. Die Außenäste werden von den Linien 37 und 38 übernommen.</p><p>Die Störung dauert voraussichtlich bis Ende August.</p>`},{label:`Unfall, Uhrzeit`,html:e=>`<p>Linie ${e}:</p><p>Unregelmäßige Intervalle in beiden Richtungen.</p><p>Voraussichtliche Dauer: 11:30 Uhr.</p><p>Grund: Verkehrsunfall im Bereich Gersthofer Straße 140.</p>`},{label:`Unbekannter Grund`,html:e=>`<p>Linie ${e}:</p><p>Es kommt zu Verzögerungen im Betrieb.</p><p>Voraussichtliche Dauer: Ende August.</p><p>Grund: Vorübergehend nicht näher bekannte Ursache.</p>`}]}static{this.styles=ir}};Z([cn({attribute:!1})],$.prototype,`hass`,void 0),Z([cn({reflect:!0})],$.prototype,`layout`,void 0),Z([cn({type:Boolean})],$.prototype,`preview`,void 0),Z([L()],$.prototype,`_config`,void 0),Z([L()],$.prototype,`_activeTab`,void 0),Z([L()],$.prototype,`_tabEdges`,void 0),Z([L()],$.prototype,`_expandedTraffic`,void 0),Z([L()],$.prototype,`_expandedElevator`,void 0),Z([L()],$.prototype,`_expandedRows`,void 0),Z([L()],$.prototype,`_expandedTransfers`,void 0),Z([L()],$.prototype,`_expandedNotices`,void 0),Z([L()],$.prototype,`_runTimes`,void 0),Z([L()],$.prototype,`_debugTraffic`,void 0),Z([L()],$.prototype,`_debugElevator`,void 0),Z([L()],$.prototype,`_debugEscalator`,void 0),Z([L()],$.prototype,`_qrOpenFor`,void 0),Z([L()],$.prototype,`_devPaletteOpen`,void 0),$=Q=Z([an(`wiener-linien-austria-card`)],$);export{$ as WienerLinienAustriaCard};