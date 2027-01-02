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
switch(t){case Boolean:e=e?_:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let n=e;switch(t){case Boolean:n=e!==null;break;case Number:n=e===null?null:Number(e);break;case Object:case Array:try{n=JSON.parse(e)}catch{n=null}}return n}},x=(e,t)=>!l(e,t),ee={attribute:!0,type:String,converter:b,reflect:!1,useDefault:!1,hasChanged:x};Symbol.metadata??=Symbol(`metadata`),h.litPropertyMetadata??=/* @__PURE__ */ new WeakMap;var S=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=ee){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let n=Symbol(),r=this.getPropertyDescriptor(e,n,t);r!==void 0&&u(this.prototype,e,r)}}static getPropertyDescriptor(e,t,n){let{get:r,set:i}=d(this.prototype,e)??{get(){return this[t]},set(e){this[t]=e}};return{get:r,set(t){let a=r?.call(this);i?.call(this,t),this.requestUpdate(e,a,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??ee}static _$Ei(){if(this.hasOwnProperty(y(`elementProperties`)))return;let e=m(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(y(`finalized`)))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(y(`properties`))){let e=this.properties,t=[...f(e),...p(e)];for(let n of t)this.createProperty(n,e[n])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[e,n]of t)this.elementProperties.set(e,n)}this._$Eh=/* @__PURE__ */ new Map;for(let[e,t]of this.elementProperties){let n=this._$Eu(e,t);n!==void 0&&this._$Eh.set(n,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let n=new Set(e.flat(1/0).reverse());for(let e of n)t.unshift(c(e))}else e!==void 0&&t.push(c(e));return t}static _$Eu(e,t){let n=t.attribute;return!1===n?void 0:typeof n==`string`?n:typeof e==`string`?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=/* @__PURE__ */ new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=/* @__PURE__ */ new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=/* @__PURE__ */ new Map,t=this.constructor.elementProperties;for(let n of t.keys())this.hasOwnProperty(n)&&(e.set(n,this[n]),delete this[n]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return s(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,n){this._$AK(e,n)}_$ET(e,t){let n=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,n);if(r!==void 0&&!0===n.reflect){let i=(n.converter?.toAttribute===void 0?b:n.converter).toAttribute(t,n.type);this._$Em=e,i==null?this.removeAttribute(r):this.setAttribute(r,i),this._$Em=null}}_$AK(e,t){let n=this.constructor,r=n._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let e=n.getPropertyOptions(r),i=typeof e.converter==`function`?{fromAttribute:e.converter}:e.converter?.fromAttribute===void 0?b:e.converter;this._$Em=r;let a=i.fromAttribute(t,e.type);this[r]=a??this._$Ej?.get(r)??a,this._$Em=null}}requestUpdate(e,t,n,r=!1,i){if(e!==void 0){let a=this.constructor;if(!1===r&&(i=this[e]),n??=a.getPropertyOptions(e),!((n.hasChanged??x)(i,t)||n.useDefault&&n.reflect&&i===this._$Ej?.get(e)&&!this.hasAttribute(a._$Eu(e,n))))return;this.C(e,t,n)}!1===this.isUpdatePending&&(this._$ES=this._$EP())}C(e,t,{useDefault:n,reflect:r,wrapped:i},a){n&&!(this._$Ej??=/* @__PURE__ */ new Map).has(e)&&(this._$Ej.set(e,a??t??this[e]),!0!==i||a!==void 0)||(this._$AL.has(e)||(this.hasUpdated||n||(t=void 0),this._$AL.set(e,t)),!0===r&&this._$Em!==e&&(this._$Eq??=/* @__PURE__ */ new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[e,t]of this._$Ep)this[e]=t;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[t,n]of e){let{wrapped:e}=n,r=this[t];!0!==e||this._$AL.has(t)||r===void 0||this.C(t,void 0,n,r)}}let e=!1,t=this._$AL;try{(e=this.shouldUpdate(t))?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(t){throw e=!1,this._$EM(),t}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=/* @__PURE__ */ new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(e){}firstUpdated(e){}};S.elementStyles=[],S.shadowRootOptions={mode:`open`},S[y(`elementProperties`)]=/* @__PURE__ */ new Map,S[y(`finalized`)]=/* @__PURE__ */ new Map,v?.({ReactiveElement:S}),(h.reactiveElementVersions??=[]).push(`2.1.2`);
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var te=globalThis,ne=e=>e,re=te.trustedTypes,ie=re?re.createPolicy(`lit-html`,{createHTML:e=>e}):void 0,ae=`$lit$`,C=`lit$${Math.random().toFixed(9).slice(2)}$`,oe=`?`+C,se=`<${oe}>`,w=document,T=()=>w.createComment(``),E=e=>e===null||typeof e!=`object`&&typeof e!=`function`,ce=Array.isArray,le=e=>ce(e)||typeof e?.[Symbol.iterator]==`function`,ue=`[ 	
\f\r]`,D=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,de=/-->/g,et=/>/g,O=RegExp(`>|${ue}(?:([^\\s"'>=/]+)(${ue}*=${ue}*(?:[^ 	
\r"'\`<>=]|("|')|))|$)`,`g`),tt=/'/g,nt=/"/g,rt=/^(?:script|style|textarea|title)$/i,it=e=>(t,...n)=>({_$litType$:e,strings:t,values:n}),k=it(1),at=it(2),A=Symbol.for(`lit-noChange`),j=Symbol.for(`lit-nothing`),ot=/* @__PURE__ */ new WeakMap,M=w.createTreeWalker(w,129);function st(e,t){if(!ce(e)||!e.hasOwnProperty(`raw`))throw Error(`invalid template strings array`);return ie===void 0?t:ie.createHTML(t)}var ct=(e,t)=>{let n=e.length-1,r=[],i,a=t===2?`<svg>`:t===3?`<math>`:``,o=D;for(let t=0;t<n;t++){let n=e[t],s,c,l=-1,u=0;for(;u<n.length&&(o.lastIndex=u,(c=o.exec(n))!==null);)u=o.lastIndex,o===D?c[1]===`!--`?o=de:c[1]===void 0?c[2]===void 0?c[3]!==void 0&&(o=O):(rt.test(c[2])&&(i=RegExp(`</`+c[2],`g`)),o=O):o=et:o===O?c[0]===`>`?(o=i??D,l=-1):c[1]===void 0?l=-2:(l=o.lastIndex-c[2].length,s=c[1],o=c[3]===void 0?O:c[3]===`"`?nt:tt):o===nt||o===tt?o=O:o===de||o===et?o=D:(o=O,i=void 0);let d=o===O&&e[t+1].startsWith(`/>`)?` `:``;a+=o===D?n+se:l>=0?(r.push(s),n.slice(0,l)+ae+n.slice(l)+C+d):n+C+(l===-2?t:d)}return[st(e,a+(e[n]||`<?>`)+(t===2?`</svg>`:t===3?`</math>`:``)),r]},lt=class e{constructor({strings:t,_$litType$:n},r){let i;this.parts=[];let a=0,o=0,s=t.length-1,c=this.parts,[l,u]=ct(t,n);if(this.el=e.createElement(l,r),M.currentNode=this.el.content,n===2||n===3){let e=this.el.content.firstChild;e.replaceWith(...e.childNodes)}for(;(i=M.nextNode())!==null&&c.length<s;){if(i.nodeType===1){if(i.hasAttributes())for(let e of i.getAttributeNames())if(e.endsWith(ae)){let t=u[o++],n=i.getAttribute(e).split(C),r=/([.?@])?(.*)/.exec(t);c.push({type:1,index:a,name:r[2],strings:n,ctor:r[1]===`.`?en:r[1]===`?`?tn:r[1]===`@`?nn:P}),i.removeAttribute(e)}else e.startsWith(C)&&(c.push({type:6,index:a}),i.removeAttribute(e));if(rt.test(i.tagName)){let e=i.textContent.split(C),t=e.length-1;if(t>0){i.textContent=re?re.emptyScript:``;for(let n=0;n<t;n++)i.append(e[n],T()),M.nextNode(),c.push({type:2,index:++a});i.append(e[t],T())}}}else if(i.nodeType===8){if(i.data===oe)c.push({type:2,index:a});else{let e=-1;for(;(e=i.data.indexOf(C,e+1))!==-1;)c.push({type:7,index:a}),e+=C.length-1}}a++}}static createElement(e,t){let n=w.createElement(`template`);return n.innerHTML=e,n}};function N(e,t,n=e,r){if(t===A)return t;let i=r===void 0?n._$Cl:n._$Co?.[r],a=E(t)?void 0:t._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(e))._$AT(e,n,r),r===void 0?n._$Cl=i:(n._$Co??=[])[r]=i),i!==void 0&&(t=N(e,i._$AS(e,t.values),i,r)),t}var ut=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:n}=this._$AD,r=(e?.creationScope??w).importNode(t,!0);M.currentNode=r;let i=M.nextNode(),a=0,o=0,s=n[0];for(;s!==void 0;){if(a===s.index){let t;s.type===2?t=new dt(i,i.nextSibling,this,e):s.type===1?t=new s.ctor(i,s.name,s.strings,this,e):s.type===6&&(t=new rn(i,this,e)),this._$AV.push(t),s=n[++o]}a!==s?.index&&(i=M.nextNode(),a++)}return M.currentNode=w,r}p(e){let t=0;for(let n of this._$AV)n!==void 0&&(n.strings===void 0?n._$AI(e[t]):(n._$AI(e,n,t),t+=n.strings.length-2)),t++}},dt=class e{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,n,r){this.type=2,this._$AH=j,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=n,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=N(this,e,t),E(e)?e===j||e==null||e===``?(this._$AH!==j&&this._$AR(),this._$AH=j):e!==this._$AH&&e!==A&&this._(e):e._$litType$===void 0?e.nodeType===void 0?le(e)?this.k(e):this._(e):this.T(e):this.$(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==j&&E(this._$AH)?this._$AA.nextSibling.data=e:this.T(w.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:n}=e,r=typeof n==`number`?this._$AC(e):(n.el===void 0&&(n.el=lt.createElement(st(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===r)this._$AH.p(t);else{let e=new ut(r,this),n=e.u(this.options);e.p(t),this.T(n),this._$AH=e}}_$AC(e){let t=ot.get(e.strings);return t===void 0&&ot.set(e.strings,t=new lt(e)),t}k(t){ce(this._$AH)||(this._$AH=[],this._$AR());let n=this._$AH,r,i=0;for(let a of t)i===n.length?n.push(r=new e(this.O(T()),this.O(T()),this,this.options)):r=n[i],r._$AI(a),i++;i<n.length&&(this._$AR(r&&r._$AB.nextSibling,i),n.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let t=ne(e).nextSibling;ne(e).remove(),e=t}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},P=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,n,r,i){this.type=1,this._$AH=j,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=i,n.length>2||n[0]!==``||n[1]!==``?(this._$AH=Array(n.length-1).fill(/* @__PURE__ */ new String),this.strings=n):this._$AH=j}_$AI(e,t=this,n,r){let i=this.strings,a=!1;if(i===void 0)e=N(this,e,t,0),(a=!E(e)||e!==this._$AH&&e!==A)&&(this._$AH=e);else{let r=e,o,s;for(e=i[0],o=0;o<i.length-1;o++)(s=N(this,r[n+o],t,o))===A&&(s=this._$AH[o]),a||=!E(s)||s!==this._$AH[o],s===j?e=j:e!==j&&(e+=(s??``)+i[o+1]),this._$AH[o]=s}a&&!r&&this.j(e)}j(e){e===j?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??``)}},en=class extends P{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===j?void 0:e}},tn=class extends P{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==j)}},nn=class extends P{constructor(e,t,n,r,i){super(e,t,n,r,i),this.type=5}_$AI(e,t=this){if((e=N(this,e,t,0)??j)===A)return;let n=this._$AH,r=e===j&&n!==j||e.capture!==n.capture||e.once!==n.once||e.passive!==n.passive,i=e!==j&&(n===j||r);r&&this.element.removeEventListener(this.name,this,n),i&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH==`function`?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},rn=class{constructor(e,t,n){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(e){N(this,e)}},an={M:ae,P:C,A:oe,C:1,L:ct,R:ut,D:le,V:N,I:dt,H:P,N:tn,U:nn,B:en,F:rn};(0,te.litHtmlPolyfillSupport)?.(lt,dt),(te.litHtmlVersions??=[]).push(`3.3.3`);var on=(e,t,n)=>{let r=n?.renderBefore??t,i=r._$litPart$;if(i===void 0){let e=n?.renderBefore??null;r._$litPart$=i=new dt(t.insertBefore(T(),e),e,void 0,n??{})}return i._$AI(e),i},sn=globalThis,F=class extends S{constructor(){
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=on(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return A}};F._$litElement$=!0,F.finalized=!0,sn.litElementHydrateSupport?.({LitElement:F}),(0,sn.litElementPolyfillSupport)?.({LitElement:F}),(sn.litElementVersions??=[]).push(`4.2.2`);
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var cn=e=>(t,n)=>{n===void 0?customElements.define(e,t):n.addInitializer(()=>{customElements.define(e,t)})},ln={attribute:!0,type:String,converter:b,reflect:!1,hasChanged:x},un=(e=ln,t,n)=>{
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
let{kind:r,metadata:i}=n,a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=/* @__PURE__ */ new Map),r===`setter`&&((e=Object.create(e)).wrapped=!0),a.set(n.name,e),r===`accessor`){let{name:r}=n;return{set(n){let i=t.get.call(this);t.set.call(this,n),this.requestUpdate(r,i,e,!0,n)},init(t){return t!==void 0&&this.C(r,void 0,e,t),t}}}if(r===`setter`){let{name:r}=n;return function(n){let i=this[r];t.call(this,n),this.requestUpdate(r,i,e,!0,n)}}throw Error(`Unsupported decorator location: `+r)};function I(e){return(t,n)=>typeof n==`object`?un(e,t,n):((e,t,n)=>{let r=t.hasOwnProperty(n);return t.constructor.createProperty(n,e),r?Object.getOwnPropertyDescriptor(t,n):void 0})(e,t,n)}
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/function L(e){return I({...e,state:!0,attribute:!1})}
/**
* @license
* Copyright 2017 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
var R={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},dn=e=>(...t)=>({_$litDirective$:e,values:t}),er=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,n){this._$Ct=e,this._$AM=t,this._$Ci=n}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}},z=dn(class extends er{constructor(e){
/**
* @license
* Copyright 2018 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
if(super(e),e.type!==R.ATTRIBUTE||e.name!==`class`||e.strings?.length>2)throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.")}render(e){return` `+Object.keys(e).filter(t=>e[t]).join(` `)+` `}update(e,[t]){if(this.st===void 0){this.st=/* @__PURE__ */ new Set,e.strings!==void 0&&(this.nt=new Set(e.strings.join(` `).split(/\s/).filter(e=>e!==``)));for(let e in t)t[e]&&!this.nt?.has(e)&&this.st.add(e);return this.render(t)}let n=e.element.classList;for(let e of this.st)e in t||(n.remove(e),this.st.delete(e));for(let e in t){let r=!!t[e];r===this.st.has(e)||this.nt?.has(e)||(r?(n.add(e),this.st.add(e)):(n.remove(e),this.st.delete(e)))}return A}}),{I:tr}=an,nr=e=>e.strings===void 0,rr={},ir=(e,t=rr)=>e._$AH=t,ar=dn(class extends er{constructor(){
/**
* @license
* Copyright 2020 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
/**
* @license
* Copyright 2021 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
super(...arguments),this.key=j}render(e,t){return this.key=e,t}update(e,[t,n]){return t!==this.key&&(ir(e),this.key=t),n}}),or=`important`,sr=` !`+or,B=dn(class extends er{constructor(e){
/**
* @license
* Copyright 2018 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/
if(super(e),e.type!==R.ATTRIBUTE||e.name!==`style`||e.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(e){return Object.keys(e).reduce((t,n)=>{let r=e[n];return r==null?t:t+`${n=n.includes(`-`)?n:n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,`-$&`).toLowerCase()}:${r};`},``)}update(e,[t]){let{style:n}=e.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(t)),this.render(t);for(let e of this.ft)t[e]??(this.ft.delete(e),e.includes(`-`)?n.removeProperty(e):n[e]=null);for(let e in t){let r=t[e];if(r!=null){this.ft.add(e);let t=typeof r==`string`&&r.endsWith(sr);e.includes(`-`)||t?n.setProperty(e,t?r.slice(0,-11):r,t?or:``):n[e]=r}}return A}}),cr=`2.8.1`,lr=`wiener_linien_austria`,ur=`#1b1464`,dr=`#fef200`;function ei(e,t){return e?k`<span lang="de">${e}</span>`:t??``}function ti(e,t,n){e.dispatchEvent(new CustomEvent(t,{detail:n,bubbles:!0,composed:!0}))}function ni(e,t,n){if(e!==`grid`)return!1;let r=t&&`grid_options`in t?t.grid_options:void 0;return typeof((r&&typeof r==`object`&&`rows`in r?r.rows:void 0)??n)==`number`}function ri(e,t,n){if(!e.has(`hass`)||e.size>1)return!0;let r=e.get(`hass`);return!r||!t||r.language!==t.language||r.themes?.darkMode!==t.themes?.darkMode||n().some(e=>r.states[e]!==t.states[e])}function V(e,t){let n=[...e];return n.sort(t),n}var ii={de:{common:{picker:{picker_modern:`Abfahrten mit Störungen und Aufzugsinfos`,picker_retro:`LED-Anzeige wie in den Wiener-Linien-Stationen`,picker_flap:`Abfahrten als Fallblattanzeige`,picker_route:`Nächste Verbindung von A nach B, mit Puffer beim Umsteigen`},editor:{add_chip:`Chip hinzufügen`,add_icon:`Symbol hinzufügen`,date_format_placeholder:`d.m.Y`,direction_label:`Fahrtrichtung`,direction_not_served:`nicht bedient`,direction_note_one_way:`Rückfahrt deaktiviert: {line} endet hier.`,direction_unavailable:`Keine Abfahrten in dieser Richtung`,entities:`Haltestellen`,entity:`Haltestelle`,header_amenities:`Symbole in diesem Slot`,header_bar_aria:`Stationsanzeige — Seite wählen`,header_chips_and_icons:`Textchips (max. {chips}) und Extra-Symbole (max. {icons})`,header_left:`Linke Seite`,header_pick_side_hint:`Seite antippen, dann unten füllen`,header_right:`Rechte Seite`,header_side_aria:`Seite der Stationsanzeige`,header_slot_empty:`leer`,line_active_aria:`Linie {line} aktiv`,line_inactive_aria:`Linie {line} inaktiv`,lines_empty_means_all:`leer = alle Linien`,lines_label:`Linien an dieser Haltestelle`,lines_selected:`{n} von {total}`,no_lines_hint:`Die Linien erscheinen, sobald diese Haltestelle Abfahrten meldet.`,no_lines_title:`Noch keine Linien verfügbar`,per_line_direction_aria:`Linie {line}: {direction}`,remove_chip_aria:`Chip {chip} entfernen`,remove_icon_aria:`Symbol {icon} entfernen`,remove_stop:`Haltestelle entfernen`,section_board:`Fallblatt-Tafel`,section_departure_row:`Abfahrtszeile`,section_extras:`Extras`,section_extras_hint:`optional`,section_footer:`Fußzeile`,section_header:`Stationsanzeige`,section_header_hint:`Direkt am Balken`,section_led_panel:`LED-Anzeige`,section_station:`Stationsband`,section_walk_time:`Gehzeit zur Haltestelle`,show_clock_short:`Uhr`,show_date_short:`Datum`,show_elevator_short:`Lift`,show_escalator_short:`Rolltreppe`,show_wc_short:`WC`,size_medium:`Mittel`,size_regular:`Standard`,size_small:`Klein`,stop_departures_aria:`Angezeigte Abfahrten an {stop}`,stop_departures_inherit:`Leer = Karteneinstellung ({n}).`,stop_departures_label:`Abfahrten`,stop_departures_less_aria:`Weniger Abfahrten an {stop} anzeigen`,stop_departures_more_aria:`Mehr Abfahrten an {stop} anzeigen`,stop_departures_own:`Nur diese Haltestelle. Karteneinstellung: {n}.`,stop_departures_requires:`Braucht „Abfahrtsliste anzeigen“.`,stop_departures_reset_aria:`Karteneinstellung für {stop} verwenden`,stop_departures_zero:`0 = keine Liste an dieser Haltestelle.`,tab_display:`Anzeige`,tab_stop:`Haltestelle`,tab_stops:`Haltestellen`,tab_tweaks:`Stil`,text_placeholder:`z. B. Name der nächsten Station`,walk_time_aria:`Gehzeit in Minuten für Linie {line} Richtung {towards}`,walk_time_branching_hint:`Gilt für alle Endstationen in dieser Richtung`,walk_time_hint:`Blendet Abfahrten aus, die ohne dich abfahren würden. Leer = kein Filter.`,walk_time_less_aria:`Gehzeit für Linie {line} verringern`,walk_time_more_aria:`Gehzeit für Linie {line} erhöhen`,walk_time_placeholder:`–`,walk_time_unit:`Minuten`}},modern:{betriebsschluss:`Betriebsschluss`,loading:`Abfahrten werden geladen …`,unavailable:`Keine Verbindung zu den Wiener Linien`,unavailable_detail:`Du musst nichts tun. Die Abfahrten erscheinen wieder, sobald die Wiener Linien antworten.`,stale_feed:`Keine aktuellen Daten`,stale_feed_detail:`Die Wiener Linien melden für diese Haltestelle veraltete Abfahrtszeiten. Sobald wieder Echtzeitdaten kommen, füllt sich die Anzeige automatisch.`,stale_feed_since:`Letzte gemeldete Abfahrt: {time}`,stale_feed_partial:`Einzelne Linien melden keine aktuellen Zeiten.`,connection_lost_partial:`Keine Verbindung zu den Wiener Linien seit {time}. Die Zeiten unten sind nicht aktuell.`,min:`Min`,now:`Jetzt`,platform_short_rail:`Gleis`,platform_short_bus:`Steig`,entity_missing:`Entität nicht verfügbar: {entity}`,no_entities_picked:`Keine Haltestelle ausgewählt`,no_entities_available:`Keine Wiener-Linien-Sensoren gefunden`,departures_list:`Kommende Abfahrten`,barrier_free_title:`Barrierefrei zugänglich`,not_barrier_free_title:`Nicht barrierefrei`,cooling_title:`Klimatisiert`,disturbance_title:`Verkehrsbehinderung gemeldet`,stops_ahead_aria_show:`Streckenverlauf für {line} Richtung {towards} anzeigen`,stops_ahead_aria_hide:`Streckenverlauf für {line} Richtung {towards} ausblenden`,stops_ahead_other_show:`{count} weitere Linien bei {stop} anzeigen`,stops_ahead_other_hide:`Weitere Linien bei {stop} ausblenden`,departure_time_title:`Voraussichtliche Abfahrt`,stop_time_title:`Voraussichtliche Ankunft`,stop_time_late:`geplant {time}, {n} min später`,stop_skipped:`Kein Halt`,stop_skipped_until:`Kein Halt bis {date}`,stop_skipped_until_time:`Kein Halt bis {time} Uhr`,stop_notice:`Hinweis der Wiener Linien`,dir_h:`Hinfahrt`,dir_r:`Rückfahrt`,dir_h_short:`H`,dir_r_short:`R`,dir_both:`Beide`,traffic_label:`Störung`,traffic_until:`Bis`,traffic_updated:`aktualisiert`,elevator_until:`Bis`,outage_planned:`Geplant ab {time}`,escalator:`Rolltreppe`,escalator_up:`Rolltreppe aufwärts`,escalator_down:`Rolltreppe abwärts`,escalator_both:`Rolltreppe auf- und abwärts`,open_in_maps:`In Karte öffnen`,qr_open:`QR-Code anzeigen`,qr_dialog_title:`QR-Code für Haltestelle`,qr_dialog_hint:`Mit dem Smartphone scannen — öffnet die Haltestelle in der Karten-App.`,qr_dialog_close:`QR-Code schließen`,delay_singular:`1 Min. verspätet`,delay_plural:`{n} Min. verspätet`,devmode_title:`DEV`,devmode_traffic_btn:`Störung testen`,devmode_elevator_btn:`Aufzug testen`,devmode_escalator_btn:`Rolltreppe testen`,devmode_colors_btn:`Linienfarben`,devmode_clear_btn:`Löschen`,editor:{accessibility_only:`Nur barrierefreie Abfahrten anzeigen`,accessibility_only_requires:`Braucht „Barrierefrei-Symbol anzeigen“.`,colors_empty_hint:`Wähle im ersten Reiter Haltestellen aus — ihre Linien erscheinen dann hier.`,colors_hint:`Optional. Ohne Überschreibung gilt die offizielle Linienfarbe.`,hide_attribution:`Datenquelle ausblenden`,hide_attribution_helper:`Wenn aktiv, wird die CC-BY-Quellenangabe am unteren Rand der Karte ausgeblendet. Die OGD-Lizenz der Wiener Linien verlangt eine sichtbare Quellenangabe, sofern der Hinweis nicht an anderer Stelle im Dashboard erscheint.`,hide_header:`Kopfzeile ausblenden`,hide_header_helper:`Blendet die Zeile mit Haltestellenname, Karten- und QR-Schaltfläche aus. Bei Haltestellen als Reiter wandern die beiden Schaltflächen in die Reiterleiste.`,layout:`Layout mehrerer Haltestellen`,layout_requires:`Wirkt erst ab zwei Haltestellen.`,layout_stacked:`Gestapelt`,layout_stacked_description:`Alle Haltestellen untereinander`,layout_tabs:`Reiter`,layout_tabs_description:`Eine Haltestelle je Reiter`,max_departures:`Anzahl Abfahrten pro Haltestelle`,max_departures_helper:`Standard sind 6. Bei 0 erscheint keine Abfahrtsliste.`,max_departures_helper_overrides:`Für Haltestellen ohne eigene Anzahl. Bei 0 erscheint keine Abfahrtsliste.`,mode_badner:`Badner Bahn`,mode_bus:`Bus`,mode_hidden_aria:`{mode} ist ausgeblendet`,mode_metro:`U-Bahn`,mode_night:`NightLine`,mode_sbahn:`S-Bahn`,mode_shown_aria:`{mode} wird angezeigt`,mode_tram:`Straßenbahn`,pick_color_for_line:`Farbe für Linie {line} wählen`,reset_color:`Auf Standard zurücksetzen`,reset_color_aria:`Linienfarbe {line} auf Standard zurücksetzen`,section_colors:`Linienfarben`,section_disruptions:`Störungen & Verspätungen`,section_layout:`Aufbau`,section_transfers:`Umsteigemöglichkeiten`,show_accessibility:`Barrierefrei-Symbol anzeigen`,show_accessibility_helper:`Rollstuhl bei barrierefreien Fahrzeugen, durchgestrichen bei Fahrzeugen mit Stufen.`,show_cooling:`Klimaanlagen-Symbol anzeigen`,show_cooling_helper:`Zeigt eine Schneeflocke neben Abfahrten mit klimatisiertem Fahrzeug. Wiener Linien melden das pro Fahrzeug — ältere Garnituren liefern die Angabe nicht.`,show_delay:`Verspätungen anzeigen`,show_delay_colors:`Verspätungen farblich hervorheben`,show_delay_colors_helper:`Färbt die Minutenzahl rot, wenn eine Abfahrt verspätet ist, und grün, wenn sie zu früh kommt.`,show_delay_colors_requires:`Braucht „Verspätungen anzeigen“.`,show_departure_time:`Voraussichtliche Abfahrtszeit anzeigen`,show_departure_time_helper:`Zeigt neben der Minutenzahl, wann das Fahrzeug abfahren sollte: bei der großen nächsten Abfahrt und in der Liste. Bei Verspätung steht die Planzeit durchgestrichen davor.`,show_departures:`Abfahrtsliste anzeigen`,show_elevator_info:`Aufzugsausfälle anzeigen`,show_escalator_info:`Rolltreppenausfälle anzeigen`,show_hero_metric:`Nächste Abfahrt groß anzeigen`,show_platform:`Gleis/Steig anzeigen`,show_qr_button:`QR-Code-Schaltfläche anzeigen`,show_stop_times:`Voraussichtliche Ankunftszeiten anzeigen`,show_stop_times_helper:`Zeigt, wann das Fahrzeug jede weitere Station erreichen sollte: Echtzeit-Abfahrt plus Fahrzeit laut Fahrplan. Bei Verspätung steht die Planzeit durchgestrichen davor.`,show_stop_times_requires:`Braucht „Zwischenstationen anzeigen“.`,show_stops_ahead:`Zwischenstationen anzeigen`,show_traffic_info:`Störungen anzeigen`,show_type_icon:`Verkehrsmittel-Symbol anzeigen`,summary_alerts:`Störungen`,summary_all_modes:`Alle Verkehrsmittel`,summary_colors_changed:`{n} angepasst`,summary_colors_official:`Offizielle Farben`,summary_cooling:`Klima`,summary_credit_hidden:`Ohne Quellenangabe`,summary_credit_shown:`Mit Quellenangabe`,summary_delays:`Verspätungen`,summary_delays_colored:`Verspätungen farbig`,summary_departure_one:`1 Abfahrt`,summary_departures:`{n} Abfahrten`,summary_elevators:`Aufzüge`,summary_escalators:`Rolltreppen`,summary_header_off:`Ohne Kopfzeile`,summary_hero:`Große Abfahrt`,summary_no_list:`Ohne Liste`,summary_no_modes:`Keine`,summary_off:`Aus`,summary_platform:`Steig`,summary_row_bare:`Nur Linie, Ziel und Zeit`,summary_some_modes:`{n} von {total}`,summary_step_free:`Barrierefrei`,summary_step_free_only:`Nur barrierefrei`,summary_stop_differs:`1 Haltestelle abweichend`,summary_stops_ahead:`Zwischenstationen`,summary_stops_differ:`{n} Haltestellen abweichend`,summary_type_icon:`Verkehrsmittel`,transfer_modes_hint:`Diese Verkehrsmittel erscheinen als Chips neben den Zwischenstationen.`,transfer_modes_requires:`Braucht „Zwischenstationen anzeigen“.`},timetable_only:`nur Fahrplan`,timetable_title:`Fahrplanzeit, keine Echtzeitdaten`},retro:{editor:{accessibility_only:`Nur barrierefreie Abfahrten anzeigen`,bloom:`Stärkeres LED-Leuchten`,bloom_helper:`Heller Kern und weicher Lichthof um die leuchtende Schrift, so wie eine echte LED-Anzeige leuchtet.`,chips:`Zusätzliche Beschriftungen`,date_format:`Datumsformat`,exit:`Ausgangssymbol`,extra_icons:`Zusätzliche Symbole`,flicker:`LED-Flackern simulieren`,header_exit_accessible:`Stufenloser Ausgang`,header_exit_none:`Kein`,header_exit_regular:`Ausgang`,housing:`LED-Gehäuserahmen anzeigen`,housing_helper:`Dunkler Rahmen um die LED-Anzeige mit dezentem Glas-Reflex obenauf.`,icon_mdi_door_open:`Offene Tür`,icon_mdi_exit_run:`Ausgang (laufende Person)`,icon_mdi_exit_to_app:`Ausgang (Tür)`,icon_mdi_stairs:`Treppe`,line_stripe:`Seitlichen Linienstreifen anzeigen`,line_stripe_helper:`4-Pixel-Balken am linken Rand jeder Zeile in der Linienfarbe.`,message_text:`Nachricht`,message_text_requires:`Braucht „Lauftext anzeigen“.`,message_ticker:`Laufschrift`,message_ticker_helper:`Zeigt alle 5 Minuten eine eigene Nachricht als Laufschrift über die Anzeige.`,platform_side:`Gleis/Steig-Seite`,platform_side_auto:`Automatisch (1 = rechts, 2 = links)`,platform_side_helper:`Standard folgt der Wiener-Linien-Beschilderung (Gleis 2 links, sonst rechts). Manuell überschreibbar.`,platform_side_left:`Immer links`,platform_side_requires:`Braucht „Steig anzeigen“.`,platform_side_right:`Immer rechts`,show_clock:`Uhr-Plakette anzeigen`,show_date:`Datums-Plakette anzeigen`,show_header:`Stationsanzeige anzeigen`,show_header_helper:`Hauptschalter. Einstellungen pro Seite bleiben gespeichert.`,show_line_pill:`Linien-Plakette anzeigen`,show_line_pill_helper:`Liniencode als gefüllte Plakette in der Linienfarbe statt als schlichter Text.`,show_platform:`Steig anzeigen`,show_station_name:`Stationsnamen anzeigen`,show_unit:`Einheit „min“ anzeigen`,show_unit_helper:`Kleines „min“ in Amber-Versalien nach jeder Minutenzahl.`,size:`Größe`,station_bg:`Stationsschild-Hintergrund`,station_bg_black:`Schwarz`,station_bg_default:`Standard`,station_bg_white:`Weiß`,style:`Stil`,style_classic:`Klassisch`,style_pixel:`Punktmatrix`,style_warm:`Warm`,text:`Beschriftung`,wheelchair_race:`Rollstuhl-Rennen (Easter Egg)`},aria_dismiss_message:`Lauftext schließen`,aria_start_race:`Barrierefreiheits-Rennen starten`,at_platform:`Einfahrt`,barrier_free_title:`Barrierefrei zugänglich`,betriebsschluss:`Betriebsschluss`,countdown_minutes:`{n} Minuten`,departures_list:`Kommende Abfahrten`,dir_both:`Beide`,dir_h:`Hinfahrt`,dir_h_short:`H`,dir_r:`Rückfahrt`,dir_r_short:`R`,entity_missing:`Entität nicht verfügbar: {entity}`,gleis:`GLEIS`,header:{icon_exit:`Ausgang`,icon_exit_access:`Stufenloser Ausgang`,icon_wc:`WC`,icon_escalator:`Rolltreppe`,icon_elevator:`Aufzug`,icon_mdi_exit_run:`Ausgang (laufende Person)`,icon_mdi_exit_to_app:`Ausgang (Tür)`,icon_mdi_door_open:`Offene Tür`,icon_mdi_stairs:`Treppe`},no_data:`Keine Abfahrten`,no_data_wrong_direction:`Keine Abfahrten in dieser Richtung`,no_data_wrong_line:`Keine Abfahrten für diese Linie`,loading:`Abfahrten werden geladen …`,no_entity:`Keine Haltestelle ausgewählt`,race_finished:`Barrierefreiheits-Rennen beendet`,race_starting_in:`Rennen startet in {n}`,race_winner_announce:`Rollstuhl {n} gewinnt das Barrierefreiheits-Rennen`,stale_feed:`Keine aktuellen Daten`,steig:`STEIG`,unavailable:`Keine Verbindung`,unit_min:`min`,via_prefix:`ÜBER`,timetable_title:`Fahrplanzeit, keine Echtzeitdaten`},flap:{no_entity:`Keine Haltestelle ausgewählt`,no_data:`Keine Abfahrten`,no_data_wrong_direction:`Keine Abfahrten in dieser Richtung`,no_data_wrong_line:`Keine Abfahrten für diese Linie`,loading:`Abfahrten werden geladen …`,betriebsschluss:`Betriebsschluss`,stale_feed:`Keine aktuellen Daten`,unavailable:`Keine Verbindung`,dir_h:`Hinfahrt`,dir_r:`Rückfahrt`,dir_h_short:`H`,dir_r_short:`R`,gleis:`GLEIS`,steig:`STEIG`,col_line:`LINIE`,col_dest:`RICHTUNG`,col_step_free:`STUFENLOS`,col_cd:`ANKUNFT`,entity_missing:`Entität nicht verfügbar: {entity}`,departures_list:`Kommende Abfahrten`,at_platform:`Einfahrt`,countdown_minutes:`{n} Minuten`,barrier_free_title:`Barrierefrei zugänglich`,not_barrier_free_title:`Nicht barrierefrei`,unit_min:`min`,dir_both:`Beide`,header:{icon_exit:`Ausgang`,icon_exit_access:`Stufenloser Ausgang`,icon_wc:`WC`,icon_escalator:`Rolltreppe`,icon_elevator:`Aufzug`,icon_mdi_exit_run:`Ausgang (laufende Person)`,icon_mdi_exit_to_app:`Ausgang (Tür)`,icon_mdi_door_open:`Offene Tür`,icon_mdi_stairs:`Treppe`},editor:{accessibility_only:`Nur barrierefreie Abfahrten anzeigen`,accessibility_only_requires:`Braucht „Rollstuhl-Plakette anzeigen“.`,chips:`Zusätzliche Beschriftungen`,date_format:`Datumsformat`,exit:`Ausgangssymbol`,extra_icons:`Zusätzliche Symbole`,header_exit_accessible:`Stufenloser Ausgang`,header_exit_none:`Kein`,header_exit_regular:`Ausgang`,hide_attribution:`Datenquelle ausblenden`,hide_attribution_helper:`Wenn aktiv, wird die CC-BY-Quellenangabe am unteren Rand der Karte ausgeblendet. Die OGD-Lizenz der Wiener Linien verlangt eine sichtbare Quellenangabe, sofern der Hinweis nicht an anderer Stelle im Dashboard erscheint.`,housing:`Gehäuserahmen anzeigen`,housing_helper:`Umrahmt die Tafel mit dem Gehäuse inkl. dezenter Innenkante und Schlagschatten. Gehäusefarbe folgt dem HA-Theme (cremefarben im Hellmodus, dunkel im Dunkelmodus). Aus = Tafel sitzt bündig auf dem Dashboard.`,icon_mdi_door_open:`Offene Tür`,icon_mdi_exit_run:`Ausgang (laufende Person)`,icon_mdi_exit_to_app:`Ausgang (Tür)`,icon_mdi_stairs:`Treppe`,max_rows:`Anzahl Zeilen`,max_rows_helper:`Wie viele Abfahrten die Tafel zeigt (1–8). Über alle Haltestellen zusammengeführt, nach Abfahrtszeit sortiert.`,show_accessibility:`Rollstuhl-Plakette anzeigen`,show_accessibility_helper:`Zeigt eine Rollstuhl-Plakette neben barrierefreien Abfahrten.`,show_clock:`Uhr-Plakette anzeigen`,show_date:`Datums-Plakette anzeigen`,show_header:`Stationsanzeige anzeigen`,show_header_helper:`Hauptschalter. Einstellungen pro Seite bleiben gespeichert.`,show_line_column:`Linienspalte anzeigen`,show_line_column_helper:`Zeigt die Spalte mit dem Liniencode. Ausschalten, wenn die Tafel ohnehin nur eine Linie zeigt.`,show_min_unit:`Einheit „min“ anzeigen`,show_min_unit_helper:`Kleines „min“ neben der Minutenzahl, wie auf echten Stationstafeln.`,show_platform:`Gleis/Steig anzeigen`,show_platform_helper:`Fügt jeder Zeile eine eigene Gleis-Plakette zwischen Ziel und Minutenzahl hinzu. Wird nur eingeblendet, wenn mindestens eine sichtbare Zeile einen Gleis-Wert hat.`,show_station_name:`Stationsnamen anzeigen`,show_station_name_helper:`Farbiges Band mit Stationsname und Uhrzeit am oberen Rand der Karte.`,size:`Größe`,station_bg:`Hintergrund Stationsschild`,station_bg_black:`Schwarz`,station_bg_helper:`Standard ist die Farbe der ersten erfassten Linie (z. B. Rot für U1, Orange für U3). Bei mehreren Linien kann eine bestimmte Linie gewählt oder auf Weiß bzw. Schwarz umgestellt werden.`,station_bg_line:`Erste Linie`,station_bg_white:`Weiß`,text:`Beschriftung`},timetable_title:`Fahrplanzeit, keine Echtzeitdaten`},route:{heading_fallback:`Verbindung`,arrival:`Ankunft`,open_in_city_map:`Im Stadtplan öffnen`,find_on_map:`In Karte suchen`,leave_in:`Abfahrt in`,now:`Jetzt`,minutes:`{n} min`,minutes_long:`{n} Minuten`,direct:`Direkt`,changes_one:`1 Umstieg`,changes_many:`{n} Umstiege`,platform_track:`Gleis {p}`,platform_stop:`Steig {p}`,stops_one:`1 Station`,stops_many:`{n} Stationen`,walk:`{n} min Fußweg`,towards:`Richtung {towards}`,late:`{n} min später`,risk_ok:`{n} min Puffer`,risk_tight:`Knapp: {n} min Puffer`,risk_at_risk:`Anschluss gefährdet: {n} min zu wenig`,transfer:`Umstieg`,replan_from_here:`Ab hier suchen`,replan_from_here_label:`Andere Verbindung ab {stop} suchen`,replan_announce:`Suche Verbindungen ab {stop}.`,replan_back:`Zurück zu {stop}`,alternatives:`Weitere Verbindungen ({n})`,disruption:`Störung`,inactive:`Außerhalb des Zeitfensters`,inactive_detail:`Aktualisiert {when}.`,no_trips:`Gerade keine Verbindung`,no_trips_detail:`Der Routenplaner findet nichts. Die nächste Aktualisierung versucht es erneut.`,loading:`Verbindungen werden geladen …`,unavailable:`Routenplaner nicht erreichbar`,unavailable_detail:`Verbindungen erscheinen wieder, sobald er antwortet.`,entity_missing:`Entität nicht verfügbar: {entity}`,trip_summary:`{dep} bis {arr}, {changes}`,updated:`Zuletzt aktualisiert {time}`,adhoc_heading:`Verbindung suchen`,adhoc_legend:`Start und Ziel`,adhoc_from:`Von`,adhoc_to:`Nach`,adhoc_swap:`Start und Ziel tauschen`,adhoc_stops_loading:`Haltestellen werden geladen …`,adhoc_pick:`Wähle Start und Ziel`,adhoc_pick_detail:`Die nächsten Verbindungen erscheinen, sobald beides gewählt ist.`,adhoc_loading:`Suche Verbindungen …`,adhoc_no_trips:`Keine Verbindung gefunden`,adhoc_no_trips_detail:`Der Routenplaner findet für diese Zeit nichts. Wähle eine andere Zeit oder Haltestelle.`,adhoc_stale:`Gerade zu viele Verbindungsabfragen, darum ein etwas älterer Stand.`,adhoc_stale_short:`Etwas älterer Stand`,adhoc_stale_short_at:`Älterer Stand von {time}`,adhoc_paused:`Aktualisierung pausiert`,adhoc_resume:`Wieder aktualisieren`,adhoc_announce:`Abfahrt in {n} Minuten. {summary}`,adhoc_announce_now:`Abfahrt jetzt. {summary}`,adhoc_no_match:`Keine passende Haltestelle. Wähle einen Vorschlag aus der Liste.`,adhoc_show_stops:`Haltestellen anzeigen`,adhoc_no_results:`Keine Haltestelle gefunden`,adhoc_matches:`{n} Treffer`,adhoc_matches_more:`{shown} von {total} Treffern. Tipp weiter, um einzugrenzen.`,adhoc_error_same_stop:`Start und Ziel sind dieselbe Haltestelle`,adhoc_error_same_stop_detail:`Wähle ein anderes Ziel.`,adhoc_error_upstream:`Routenplaner nicht erreichbar`,adhoc_error_retry_detail:`Neuer Versuch in {s}\xA0s.`,adhoc_error_rate_limited:`Gerade zu viele Verbindungsabfragen`,adhoc_error_not_loaded:`Wiener Linien Austria ist nicht geladen`,adhoc_error_not_loaded_detail:`Richte in der Integration eine Haltestelle oder Verbindung ein. Die Karte schaut jede Minute nach.`,adhoc_error_catalogue:`Haltestellenliste nicht verfügbar`,adhoc_error_invalid_stop:`Haltestelle nicht gefunden`,adhoc_error_invalid_stop_detail:`Wähle eine andere Haltestelle.`,adhoc_error_too_close:`Die Haltestellen liegen zu nah beieinander`,adhoc_error_too_close_detail:`Wähle Haltestellen, die weiter auseinander liegen.`,adhoc_error_stop_unknown:`Der Routenplaner kennt diese Haltestelle nicht`,adhoc_error_stop_unknown_detail:`Wähle eine andere Haltestelle.`,adhoc_error_no_timetable:`Für heute ist kein Fahrplan veröffentlicht`,adhoc_error_no_timetable_detail:`Die Karte schaut in ein paar Minuten wieder nach.`,adhoc_error_refused:`Der Routenplaner kann diese Verbindung nicht planen`,adhoc_error_refused_detail:`Wähle andere Haltestellen.`,adhoc_error_unknown:`Verbindungssuche fehlgeschlagen`,not_a_route:`Das ist ein Abfahrtsmonitor, keine Verbindung. Wähle im Editor eine Verbindung.`,when_legend:`Wann`,when_now:`Jetzt`,when_depart:`Abfahrt um`,when_arrive:`Ankunft bis`,when_input:`Datum und Uhrzeit`,page_legend:`Frühere oder spätere Verbindung`,page_earlier:`Früher`,page_later:`Später`,page_requests_left:`Noch\xA0{n}\xA0Abfragen`,page_requests_left_one:`Noch\xA01\xA0Abfrage`,page_wait:`Nächste Abfrage in\xA0{s}\xA0s`,page_every_seconds:`alle {s}\xA0s`,page_every_minute:`pro\xA0Minute`,page_why:`Bis zu {max} Abfragen am Stück, dann eine {every}. So schont die Karte den Routenplaner der Wiener Linien.`,page_why_label:`Mehr zum Limit`,page_refill_in:`+1\xA0in\xA0{s}\xA0s`,planned_departs:`Abfahrt {day}`,planned_arrives:`Ankunft {time}`,day_today:`heute`,day_tomorrow:`morgen`,adhoc_announce_planned:`Abfahrt {day} um {time}. {summary}`,live:`Echtzeit`,every_minutes:`alle {n} min`,then_at:`danach {times}`,access_elevator:`Aufzug`,access_elevator_up:`Aufzug nach oben`,access_elevator_down:`Aufzug nach unten`,access_stairs:`Stiegen`,access_stairs_up:`Stiegen hinauf`,access_stairs_down:`Stiegen hinunter`,access_escalator:`Rolltreppe`,access_escalator_up:`Rolltreppe nach oben`,access_escalator_down:`Rolltreppe nach unten`,access_ramp:`Rampe`,access_ramp_up:`Rampe hinauf`,access_ramp_down:`Rampe hinunter`,lift_out:`außer Betrieb`,lift_out_notice:`Aufzug außer Betrieb: {station}`,escalator_out_notice:`Rolltreppe außer Betrieb: {station}`,low_floor:`Niederflurfahrzeug`,stops_between:`Stationen dazwischen, {line}`,last_connection:`Letzte Verbindung ohne Nachtbus {time}`,planned_late:`geplant {time}, {n} min später`,next_catchable:`Nächster erreichbar: {time}`,editor:{entity:`Verbindung`,entity_helper:`Leer lassen, um Start und Ziel direkt auf der Karte zu wählen. Zur Wahl stehen nur eingerichtete Verbindungen.`,title:`Überschrift`,title_helper:`Leer lassen für „Start → Ziel“.`,alternatives:`Weitere Verbindungen`,alternatives_helper:`Wie viele spätere Verbindungen unter der besten stehen. 0 blendet sie aus.`,replan_from_change:`Ab Umstieg neu suchen`,replan_from_change_helper:`Ein Button an jedem Umstieg sucht, was ab dieser Station weiterfährt. Hilft vor allem, wenn ein Anschluss knapp ist.`,show_map_pins:`Karten-Pins anzeigen`,show_map_pins_helper:`Ein Pin neben jeder Einstiegshaltestelle und neben dem Ziel öffnet die Haltestelle im Stadtplan.`,hide_attribution:`Datenquelle ausblenden`,hide_attribution_helper:`Die OGD-Lizenz der Wiener Linien verlangt eine sichtbare Quellenangabe, sofern sie nicht an anderer Stelle im Dashboard steht.`,no_routes:`Noch keine Verbindung eingerichtet. Start und Ziel lassen sich direkt auf der Karte wählen, oder du richtest eine feste Verbindung ein.`,add_route:`Verbindung einrichten`,from:`Vorauswahl Start`,from_helper:`Gilt, bis jemand auf diesem Gerät eine andere Haltestelle wählt.`,to:`Vorauswahl Ziel`,to_helper:`Gilt, bis jemand auf diesem Gerät eine andere Haltestelle wählt.`,step_free:`Stufenlos`,step_free_helper:`Nur Verbindungen mit Aufzug oder Rampe statt Stiegen und Rolltreppen, und mit Niederflurfahrzeugen.`}}},en:{common:{picker:{picker_modern:`Departures with disruptions and lift status`,picker_retro:`LED display like the ones at Wiener Linien stations`,picker_flap:`Departures on a split-flap board`,picker_route:`Next connection from A to B, with time to spare at each change`},editor:{add_chip:`Add chip`,add_icon:`Add icon`,date_format_placeholder:`d.m.Y`,direction_label:`Direction`,direction_not_served:`not served`,direction_note_one_way:`Return direction disabled: {line} terminates here.`,direction_unavailable:`No departures in this direction`,entities:`Stops`,entity:`Stop`,header_amenities:`Icons in this slot`,header_bar_aria:`Station sign — choose a side`,header_chips_and_icons:`Text chips (max. {chips}) and extra icons (max. {icons})`,header_left:`Left side`,header_pick_side_hint:`Tap a side, then fill it in below`,header_right:`Right side`,header_side_aria:`Station sign side`,header_slot_empty:`empty`,line_active_aria:`Line {line} active`,line_inactive_aria:`Line {line} inactive`,lines_empty_means_all:`empty = all lines`,lines_label:`Lines at this stop`,lines_selected:`{n} of {total}`,no_lines_hint:`Lines appear as soon as this stop reports departures.`,no_lines_title:`No lines yet`,per_line_direction_aria:`Line {line}: {direction}`,remove_chip_aria:`Remove chip {chip}`,remove_icon_aria:`Remove icon {icon}`,remove_stop:`Remove stop`,section_board:`Split-flap board`,section_departure_row:`Departure row`,section_extras:`Extras`,section_extras_hint:`optional`,section_footer:`Footer`,section_header:`Station sign`,section_header_hint:`Edit on the bar`,section_led_panel:`LED panel`,section_station:`Station band`,section_walk_time:`Walking time to the stop`,show_clock_short:`Clock`,show_date_short:`Date`,show_elevator_short:`Elevator`,show_escalator_short:`Escalator`,show_wc_short:`WC`,size_medium:`Medium`,size_regular:`Standard`,size_small:`Small`,stop_departures_aria:`Departures shown at {stop}`,stop_departures_inherit:`Empty = card setting ({n}).`,stop_departures_label:`Departures`,stop_departures_less_aria:`Show fewer departures at {stop}`,stop_departures_more_aria:`Show more departures at {stop}`,stop_departures_own:`This stop only. Card setting: {n}.`,stop_departures_requires:`Requires “Show departure list”.`,stop_departures_reset_aria:`Use card setting at {stop}`,stop_departures_zero:`0 = no list at this stop.`,tab_display:`Display`,tab_stop:`Stop`,tab_stops:`Stops`,tab_tweaks:`Style`,text_placeholder:`e.g. name of the next station`,walk_time_aria:`Walking time in minutes for line {line} towards {towards}`,walk_time_branching_hint:`Applies to every terminus in this direction`,walk_time_hint:`Hides departures that would leave without you. Empty = no filter.`,walk_time_less_aria:`Decrease walking time for line {line}`,walk_time_more_aria:`Increase walking time for line {line}`,walk_time_placeholder:`–`,walk_time_unit:`minutes`}},modern:{betriebsschluss:`End of service`,loading:`Loading departures …`,unavailable:`Can't reach Wiener Linien`,unavailable_detail:`Nothing to do on your side. Departures come back as soon as Wiener Linien answers.`,stale_feed:`No live data`,stale_feed_detail:`Wiener Linien is sending out-of-date departure times for this stop. Departures return automatically once live data resumes.`,stale_feed_since:`Last reported departure: {time}`,stale_feed_partial:`Some lines aren't reporting current times.`,connection_lost_partial:`No connection to Wiener Linien since {time}. The times below aren't current.`,min:`min`,now:`Now`,platform_short_rail:`Track`,platform_short_bus:`Bay`,entity_missing:`Entity not available: {entity}`,no_entities_picked:`No stop selected`,no_entities_available:`No Wiener Linien sensors found`,departures_list:`Upcoming departures`,barrier_free_title:`Step-free access`,not_barrier_free_title:`Step-free access not available`,cooling_title:`Air conditioned`,disturbance_title:`Traffic disruption reported`,stops_ahead_aria_show:`Show stops ahead for {line} towards {towards}`,stops_ahead_aria_hide:`Hide stops ahead for {line} towards {towards}`,stops_ahead_other_show:`Show {count} more lines at {stop}`,stops_ahead_other_hide:`Hide other lines at {stop}`,departure_time_title:`Estimated departure`,stop_time_title:`Estimated arrival`,stop_time_late:`scheduled {time}, {n} min late`,stop_skipped:`No stop`,stop_skipped_until:`No stop until {date}`,stop_skipped_until_time:`No stop until {time}`,stop_notice:`Wiener Linien notice`,dir_h:`Outbound`,dir_r:`Return`,dir_h_short:`H`,dir_r_short:`R`,dir_both:`Both`,traffic_label:`Disruption`,traffic_until:`Until`,traffic_updated:`updated`,elevator_until:`Until`,outage_planned:`Planned from {time}`,escalator:`Escalator`,escalator_up:`Escalator going up`,escalator_down:`Escalator going down`,escalator_both:`Escalator, up and down`,open_in_maps:`Open in maps`,qr_open:`Show QR code`,qr_dialog_title:`QR code for stop`,qr_dialog_hint:`Scan with your phone — opens the stop in your maps app.`,qr_dialog_close:`Close QR code`,delay_singular:`1 min. late`,delay_plural:`{n} min. late`,devmode_title:`DEV`,devmode_traffic_btn:`Test disruption`,devmode_elevator_btn:`Test elevator`,devmode_escalator_btn:`Test escalator`,devmode_colors_btn:`Line colours`,devmode_clear_btn:`Clear`,editor:{accessibility_only:`Only show step-free departures`,accessibility_only_requires:`Requires “Show step-free icon”.`,colors_empty_hint:`Pick stops on the Stops tab — their lines will show up here.`,colors_hint:`Optional. Without an override the official line colour applies.`,hide_attribution:`Hide data source`,hide_attribution_helper:`When on, the CC-BY credit at the bottom of the card is hidden. The Wiener Linien Open Government Data licence requires visible attribution unless you keep the credit elsewhere on the dashboard.`,hide_header:`Hide header`,hide_header_helper:`Hides the row with the stop name and the map and QR-code buttons. With stops as tabs, the two buttons move to the tab strip.`,layout:`Multi-stop layout`,layout_requires:`Only takes effect with two or more stops.`,layout_stacked:`Stacked`,layout_stacked_description:`Every stop, one below the other`,layout_tabs:`Tabs`,layout_tabs_description:`One stop per tab`,max_departures:`Departures per stop`,max_departures_helper:`6 by default. At 0 no departure list is shown.`,max_departures_helper_overrides:`For stops without their own number. At 0 no departure list is shown.`,mode_badner:`Badner Bahn`,mode_bus:`Bus`,mode_hidden_aria:`{mode} hidden`,mode_metro:`Metro`,mode_night:`NightLine`,mode_sbahn:`S-Bahn`,mode_shown_aria:`{mode} shown`,mode_tram:`Tram`,pick_color_for_line:`Pick colour for line {line}`,reset_color:`Reset to default`,reset_color_aria:`Reset line colour {line} to default`,section_colors:`Line colours`,section_disruptions:`Disruptions & delays`,section_layout:`Layout`,section_transfers:`Transfer options`,show_accessibility:`Show step-free icon`,show_accessibility_helper:`A wheelchair on step-free vehicles, struck through on vehicles with steps.`,show_cooling:`Show air-conditioning icon`,show_cooling_helper:`Shows a snowflake beside departures with an air-conditioned vehicle. Wiener Linien report this per vehicle — older trains and trams don't send it.`,show_delay:`Show delays`,show_delay_colors:`Colour-code delays`,show_delay_colors_helper:`Turns the countdown number red when a departure runs late and green when it runs early.`,show_delay_colors_requires:`Requires “Show delays”.`,show_departure_time:`Show estimated departure time`,show_departure_time_helper:`Shows when the vehicle should leave, next to the countdown: in the large next departure and in the list. A late departure shows the scheduled time struck through.`,show_departures:`Show departure list`,show_elevator_info:`Show elevator outages`,show_escalator_info:`Show escalator outages`,show_hero_metric:`Show next departure large`,show_platform:`Show platform / track`,show_qr_button:`Show QR-code button`,show_stop_times:`Show estimated arrival times`,show_stop_times_helper:`Shows when the vehicle should reach each stop ahead: its live departure plus the scheduled travel time. A late departure shows the scheduled time struck through.`,show_stop_times_requires:`Requires “Show intermediate stops”.`,show_stops_ahead:`Show intermediate stops`,show_traffic_info:`Show disruption alerts`,show_type_icon:`Show vehicle-type icon`,summary_alerts:`Alerts`,summary_all_modes:`All modes`,summary_colors_changed:`{n} changed`,summary_colors_official:`Official colours`,summary_cooling:`Air-con`,summary_credit_hidden:`No credit`,summary_credit_shown:`Credit shown`,summary_delays:`Delays`,summary_delays_colored:`Delays in colour`,summary_departure_one:`1 departure`,summary_departures:`{n} departures`,summary_elevators:`Elevators`,summary_escalators:`Escalators`,summary_header_off:`No header`,summary_hero:`Large departure`,summary_no_list:`No list`,summary_no_modes:`None`,summary_off:`Off`,summary_platform:`Platform`,summary_row_bare:`Line, destination and time only`,summary_some_modes:`{n} of {total}`,summary_step_free:`Step-free`,summary_step_free_only:`Step-free only`,summary_stop_differs:`1 stop differs`,summary_stops_ahead:`Stops ahead`,summary_stops_differ:`{n} stops differ`,summary_type_icon:`Vehicle type`,transfer_modes_hint:`These modes appear as chips beside each intermediate stop.`,transfer_modes_requires:`Requires “Show intermediate stops”.`},timetable_only:`Timetable only`,timetable_title:`Scheduled time, no live data`},retro:{editor:{accessibility_only:`Only show step-free departures`,bloom:`Stronger LED glow`,bloom_helper:`A bright core and a soft halo around the lit text, the way a real LED sign glows.`,chips:`Extra labels`,date_format:`Date format`,exit:`Exit icon`,extra_icons:`Extra icons`,flicker:`Simulate LED flicker`,header_exit_accessible:`Step-free exit`,header_exit_none:`None`,header_exit_regular:`Exit`,housing:`Show LED cabinet frame`,housing_helper:`Dark bezel around the LED panel with a subtle glass reflection on top.`,icon_mdi_door_open:`Open door`,icon_mdi_exit_run:`Exit (running person)`,icon_mdi_exit_to_app:`Exit (door)`,icon_mdi_stairs:`Stairs`,line_stripe:`Show line stripe`,line_stripe_helper:`A 4 px coloured bar at the left edge of each row, matched to the line.`,message_text:`Message`,message_text_requires:`Requires “Show ticker”.`,message_ticker:`Scrolling message`,message_ticker_helper:`Runs a custom message across the display every 5 minutes.`,platform_side:`Platform side`,platform_side_auto:`Auto (1 = right, 2 = left)`,platform_side_helper:`Default follows Wiener Linien signage (platform 2 on the left, otherwise right). Override manually if needed.`,platform_side_left:`Always left`,platform_side_requires:`Requires “Show platform”.`,platform_side_right:`Always right`,show_clock:`Show clock chip`,show_date:`Show date chip`,show_header:`Show station sign`,show_header_helper:`Master switch. Per-side settings are kept.`,show_line_pill:`Show line badge`,show_line_pill_helper:`Renders the line code as a filled badge in the line colour rather than plain text.`,show_platform:`Show platform`,show_station_name:`Show station name`,show_unit:`Show the “min” unit`,show_unit_helper:`Trail each countdown number with a small amber "min" caption.`,size:`Size`,station_bg:`Station-name background`,station_bg_black:`Black`,station_bg_default:`Default`,station_bg_white:`White`,style:`Style`,style_classic:`Classic`,style_pixel:`Dot matrix`,style_warm:`Warm`,text:`Sign text`,wheelchair_race:`Wheelchair race (easter egg)`},aria_dismiss_message:`Dismiss scrolling message`,aria_start_race:`Start accessibility race`,at_platform:`Arriving`,barrier_free_title:`Step-free access`,betriebsschluss:`End of service`,countdown_minutes:`{n} minutes`,departures_list:`Upcoming departures`,dir_both:`Both`,dir_h:`Outbound`,dir_h_short:`H`,dir_r:`Return`,dir_r_short:`R`,entity_missing:`Entity not available: {entity}`,gleis:`PLATF.`,header:{icon_exit:`Exit`,icon_exit_access:`Step-free exit`,icon_wc:`Toilet`,icon_escalator:`Escalator`,icon_elevator:`Elevator`,icon_mdi_exit_run:`Exit (running person)`,icon_mdi_exit_to_app:`Exit (door)`,icon_mdi_door_open:`Open door`,icon_mdi_stairs:`Stairs`},no_data:`No departures`,no_data_wrong_direction:`No departures in this direction`,no_data_wrong_line:`No departures for this line`,loading:`Loading departures …`,no_entity:`No stop selected`,race_finished:`Accessibility race finished`,race_starting_in:`Race starting in {n}`,race_winner_announce:`Wheelchair {n} wins the accessibility race`,stale_feed:`No live data`,steig:`BAY`,unavailable:`No connection`,unit_min:`min`,via_prefix:`VIA`,timetable_title:`Scheduled time, no live data`},flap:{no_entity:`No stop selected`,no_data:`No departures`,no_data_wrong_direction:`No departures in this direction`,no_data_wrong_line:`No departures for this line`,loading:`Loading departures …`,betriebsschluss:`End of service`,stale_feed:`No live data`,unavailable:`No connection`,dir_h:`Outbound`,dir_r:`Return`,dir_h_short:`H`,dir_r_short:`R`,gleis:`PLATF.`,steig:`BAY`,col_line:`LINE`,col_dest:`DIRECTION`,col_step_free:`STEP-FREE`,col_cd:`ARRIVAL`,entity_missing:`Entity not available: {entity}`,departures_list:`Upcoming departures`,at_platform:`Arriving`,countdown_minutes:`{n} minutes`,barrier_free_title:`Step-free access`,not_barrier_free_title:`Step-free access not available`,unit_min:`min`,dir_both:`Both`,header:{icon_exit:`Exit`,icon_exit_access:`Step-free exit`,icon_wc:`Toilet`,icon_escalator:`Escalator`,icon_elevator:`Elevator`,icon_mdi_exit_run:`Exit (running person)`,icon_mdi_exit_to_app:`Exit (door)`,icon_mdi_door_open:`Open door`,icon_mdi_stairs:`Stairs`},editor:{accessibility_only:`Only show step-free departures`,accessibility_only_requires:`Requires “Show wheelchair badge”.`,chips:`Extra labels`,date_format:`Date format`,exit:`Exit icon`,extra_icons:`Extra icons`,header_exit_accessible:`Step-free exit`,header_exit_none:`None`,header_exit_regular:`Exit`,hide_attribution:`Hide data source`,hide_attribution_helper:`When on, the CC-BY credit at the bottom of the card is hidden. The Wiener Linien Open Government Data licence requires visible attribution unless you keep the credit elsewhere on the dashboard.`,housing:`Show cabinet frame`,housing_helper:`Wraps the board in the cabinet with a soft inset bevel and drop shadow. Cabinet colour follows your HA theme (cream on light, dark on dark). When off, the board sits flush against the dashboard.`,icon_mdi_door_open:`Open door`,icon_mdi_exit_run:`Exit (running person)`,icon_mdi_exit_to_app:`Exit (door)`,icon_mdi_stairs:`Stairs`,max_rows:`Number of rows`,max_rows_helper:`How many departures to show on the board (1–8). Merged across all stops, sorted by countdown.`,show_accessibility:`Show step-free tile`,show_accessibility_helper:`Add a wheelchair pictogram tile next to step-free departures.`,show_clock:`Show clock chip`,show_date:`Show date chip`,show_header:`Show station sign`,show_header_helper:`Master switch. Per-side settings are kept.`,show_line_column:`Show line column`,show_line_column_helper:`Shows the column carrying the line code. Turn it off when the board only ever shows one line.`,show_min_unit:`Show "min" caption`,show_min_unit_helper:`Small label next to the countdown number, like real station boards.`,show_platform:`Show platform / track`,show_platform_helper:`Adds a per-row platform tile between the destination and the countdown. Only shown when at least one visible row has a platform value.`,show_station_name:`Show station name`,show_station_name_helper:`Coloured band with the station name and current time at the top of the card.`,size:`Size`,station_bg:`Station-name background`,station_bg_black:`Black`,station_bg_helper:`Default is the colour of the first tracked line (e.g. red for U1, orange for U3). On multi-line boards you can pick a specific line, or override with solid white or black.`,station_bg_line:`First line`,station_bg_white:`White`,text:`Sign text`},timetable_title:`Scheduled time, no live data`},route:{heading_fallback:`Route`,arrival:`Arrival`,open_in_city_map:`Open in city map`,find_on_map:`Find on map`,leave_in:`Leave in`,now:`Now`,minutes:`{n} min`,minutes_long:`{n} minutes`,direct:`Direct`,changes_one:`1 change`,changes_many:`{n} changes`,platform_track:`Platform {p}`,platform_stop:`Stop {p}`,stops_one:`1 stop`,stops_many:`{n} stops`,walk:`{n} min walk`,towards:`towards {towards}`,late:`{n} min late`,risk_ok:`{n} min to spare`,risk_tight:`Tight: {n} min to spare`,risk_at_risk:`Connection at risk: {n} min short`,transfer:`Change`,replan_from_here:`Search from here`,replan_from_here_label:`Find another connection from {stop}`,replan_announce:`Searching for connections from {stop}.`,replan_back:`Back to {stop}`,alternatives:`More connections ({n})`,disruption:`Disruption`,inactive:`Outside the refresh window`,inactive_detail:`Updates {when}.`,no_trips:`No connection right now`,no_trips_detail:`The trip planner found nothing. The next update tries again.`,loading:`Loading connections …`,unavailable:`Can't reach the trip planner`,unavailable_detail:`Connections come back as soon as it answers.`,entity_missing:`Entity not available: {entity}`,trip_summary:`{dep} to {arr}, {changes}`,updated:`Last updated {time}`,adhoc_heading:`Plan a trip`,adhoc_legend:`Origin and destination`,adhoc_from:`From`,adhoc_to:`To`,adhoc_swap:`Swap origin and destination`,adhoc_stops_loading:`Loading stops …`,adhoc_pick:`Pick an origin and a destination`,adhoc_pick_detail:`The next connections show up once both are set.`,adhoc_loading:`Finding connections …`,adhoc_no_trips:`No connection found`,adhoc_no_trips_detail:`The trip planner finds nothing for this time. Pick another time or stop.`,adhoc_stale:`Too many route requests right now, so this is a slightly older plan.`,adhoc_stale_short:`A slightly older plan`,adhoc_stale_short_at:`Older plan from {time}`,adhoc_paused:`Updates paused`,adhoc_resume:`Resume updates`,adhoc_announce:`Leave in {n} minutes. {summary}`,adhoc_announce_now:`Leave now. {summary}`,adhoc_no_match:`No matching stop. Pick a suggestion from the list.`,adhoc_show_stops:`Show stops`,adhoc_no_results:`No stop found`,adhoc_matches:`Matches: {n}`,adhoc_matches_more:`Showing {shown} of {total}. Keep typing to narrow it down.`,adhoc_error_same_stop:`Origin and destination are the same stop`,adhoc_error_same_stop_detail:`Pick a different destination.`,adhoc_error_upstream:`Can't reach the trip planner`,adhoc_error_retry_detail:`Trying again in {s}\xA0s.`,adhoc_error_rate_limited:`Too many route requests right now`,adhoc_error_not_loaded:`Wiener Linien Austria isn't loaded`,adhoc_error_not_loaded_detail:`Set up a stop or a route in the integration. The card checks again every minute.`,adhoc_error_catalogue:`Stop list unavailable`,adhoc_error_invalid_stop:`Stop not found`,adhoc_error_invalid_stop_detail:`Pick another stop.`,adhoc_error_too_close:`These stops are too close together`,adhoc_error_too_close_detail:`Pick stops further apart.`,adhoc_error_stop_unknown:`The trip planner doesn't know this stop`,adhoc_error_stop_unknown_detail:`Pick a different stop.`,adhoc_error_no_timetable:`No timetable published for today`,adhoc_error_no_timetable_detail:`The card checks again in a few minutes.`,adhoc_error_refused:`The trip planner can't plan this trip`,adhoc_error_refused_detail:`Pick different stops.`,adhoc_error_unknown:`Trip search failed`,not_a_route:`This is a departure board, not a route. Pick a route in the editor.`,when_legend:`When`,when_now:`Now`,when_depart:`Depart at`,when_arrive:`Arrive by`,when_input:`Date and time`,page_legend:`Earlier or later connection`,page_earlier:`Earlier`,page_later:`Later`,page_requests_left:`{n}\xA0requests\xA0left`,page_requests_left_one:`1\xA0request\xA0left`,page_wait:`Next request in\xA0{s}\xA0s`,page_every_seconds:`every {s}\xA0s`,page_every_minute:`a\xA0minute`,page_why:`Up to {max} requests in a row, then one {every}, so the card goes easy on the Wiener Linien trip planner.`,page_why_label:`About the limit`,page_refill_in:`+1\xA0in\xA0{s}\xA0s`,planned_departs:`Leave {day}`,planned_arrives:`Arrive {time}`,day_today:`today`,day_tomorrow:`tomorrow`,adhoc_announce_planned:`Leave {day} at {time}. {summary}`,live:`Live`,every_minutes:`every {n} min`,then_at:`then {times}`,access_elevator:`Lift`,access_elevator_up:`Lift up`,access_elevator_down:`Lift down`,access_stairs:`Stairs`,access_stairs_up:`Stairs up`,access_stairs_down:`Stairs down`,access_escalator:`Escalator`,access_escalator_up:`Escalator up`,access_escalator_down:`Escalator down`,access_ramp:`Ramp`,access_ramp_up:`Ramp up`,access_ramp_down:`Ramp down`,lift_out:`out of service`,lift_out_notice:`Lift out of service: {station}`,escalator_out_notice:`Escalator out of service: {station}`,low_floor:`Low-floor vehicle`,stops_between:`Stops in between, {line}`,last_connection:`Last connection without night bus {time}`,planned_late:`scheduled {time}, {n} min late`,next_catchable:`Next you can catch: {time}`,editor:{entity:`Route`,entity_helper:`Leave empty to pick origin and destination right on the card. Only routes you've set up are listed.`,title:`Heading`,title_helper:`Leave empty for “Start → Destination”.`,alternatives:`More connections`,alternatives_helper:`How many later connections to list under the best one. 0 hides them.`,replan_from_change:`Search again from a change`,replan_from_change_helper:`A button at each change looks up what else goes onward from that stop. Most useful when a connection is tight.`,show_map_pins:`Show map pins`,show_map_pins_helper:`A pin beside each boarding stop and the destination opens that stop on the city map.`,hide_attribution:`Hide data source`,hide_attribution_helper:`The Wiener Linien OGD licence requires a visible credit unless it appears elsewhere on the dashboard.`,no_routes:`No route set up yet. You can pick origin and destination right on the card, or set up a fixed route.`,add_route:`Set up a route`,from:`Preselected origin`,from_helper:`Applies until someone picks another stop on this device.`,to:`Preselected destination`,to_helper:`Applies until someone picks another stop on this device.`,step_free:`Step-free`,step_free_helper:`Only connections with lifts or ramps instead of stairs and escalators, and with low-floor vehicles.`}}}},ai=ii.de??{};function oi(e,t){let n=function(e,t){return e.split(`.`).reduce((e,t)=>{if(e&&typeof e==`object`&&t in e)return e[t]},t)}(e,t);return typeof n==`string`?n:void 0}function H(e,t,n){let r=oi(e,ii[((t.configLanguage||t.hassLanguage||`de`).split(/[-_]/)[0]??`de`)===`en`?`en`:`de`]??ai);if(r===void 0&&(r=oi(e,ai)),r===void 0)return e;if(n)for(let[e,t]of Object.entries(n))r=r.replace(`{${e}}`,String(t));return r}var si=`rz-version-banner-r3`,ci={en:{update:(e,t)=>`${e} ${t} is installed. Reload the page to finish the update.`,reload:`Reload`,reloading:`Reloading…`,stuck:`The old card is still in the cache. Clear the site data for Home Assistant in your browser, or reset the frontend cache in the app settings.`,hide:`Hide`},de:{update:(e,t)=>`${e} ${t} ist installiert. Lade die Seite neu, um das Update abzuschließen.`,reload:`Neu laden`,reloading:`Wird neu geladen…`,stuck:`Die alte Karte liegt noch im Cache. Lösche im Browser die Websitedaten für Home Assistant oder setze in den App-Einstellungen den Frontend-Cache zurück.`,hide:`Ausblenden`}},li=`M21,10.12H14.22L16.96,7.3C14.23,4.6 9.81,4.5 7.08,7.2C4.35,9.91 4.35,14.28 7.08,17C9.81,19.7 14.23,19.7 16.96,17C18.32,15.65 19,14.08 19,12.1H21C21,14.08 20.12,16.65 18.36,18.39C14.85,21.87 9.15,21.87 5.64,18.39C2.14,14.92 2.11,9.28 5.62,5.81C9.13,2.34 14.76,2.34 18.27,5.81L21,3V10.12M12.5,8V12.25L16,14.33L15.28,15.54L11,13V8H12.5Z`,ui=`M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z`,di=/* @__PURE__ */ new Set,U=/* @__PURE__ */ new WeakMap,ea=/* @__PURE__ */ new WeakMap,ta=/* @__PURE__ */ new WeakMap,na=/* @__PURE__ */ new WeakMap,ra=/* @__PURE__ */ new WeakSet,ia=/* @__PURE__ */ new Set,aa=/* @__PURE__ */ new Set,oa=/* @__PURE__ */ new Set,sa={},ca=`rz-version-banner:`,la=5e3,ua=6e4,da=13;function eo(e){for(let t of di)t(e)}function to(e,t){let n=e.get(t);return n||(n=/* @__PURE__ */ new Map,e.set(t,n)),n}async function no(e,t,n){let r=e.callWS;if(typeof r!=`function`)return null;let i=t=>r.call(e,{type:t});try{let r=(await i(t))?.version;if(typeof r!=`string`||r===``)return null;let a=(n?e.config:await i(`get_config`))?.state;return typeof a==`string`&&a!==`RUNNING`?void 0:r}catch{}}function ro(e,t,n){let r=to(ea,t),i=na.get(t)??0;if(r.get(n)===i||U.get(t)?.has(n))return;r.set(n,i);let a=ta.get(t)?.get(n)??0;no(e,n,i===0&&a===0).then(e=>{(na.get(t)??0)===i&&(e===void 0?to(ta,t).set(n,a+1):to(U,t).set(n,e),e===void 0&&a<da?setTimeout(()=>{r.get(n)===i&&(r.delete(n),eo({kind:`retry`,key:t,type:n}))},Math.min(la*2**a,ua)):r.delete(n),eo({kind:`answer`,key:t,type:n}))})}function io(e){if(ra.has(e))return;ra.add(e);let t=e.addEventListener;typeof t==`function`&&t.call(e,`ready`,()=>{na.set(e,(na.get(e)??0)+1),U.get(e)?.clear(),ta.get(e)?.clear(),eo({kind:`reconnect`,key:e})})}function ao(e,t){try{return window.sessionStorage.getItem(`${ca}${e}:${t}`)===`1`}catch{return!1}}function oo(e,t){try{window.sessionStorage.setItem(`${ca}${e}:${t}`,`1`)}catch{}}function so(e){try{let t=window.sessionStorage;for(let n=t.length-1;n>=0;--n){let r=t.key(n);r?.startsWith(ca)&&r.includes(`:${e}@`)&&t.removeItem(r)}}catch{}}async function co(){let e=(async()=>{let e=globalThis.caches;if(!e)return;let t=await e.keys();await Promise.all(t.map(t=>e.delete(t)))})().catch(()=>void 0);await Promise.race([e,new Promise(e=>setTimeout(e,2e3))]),window.location.reload()}function lo(e,t){return e.localeCompare(t,`en`,{numeric:!0})>0}function uo(e){return(e?.locale?.language??e?.language??``).toLowerCase().startsWith(`de`)?`de`:`en`}var es=class extends F{static{this.properties={domain:{attribute:!1},version:{attribute:!1},name:{attribute:!1},_answer:{state:!0},_busy:{state:!0},_lang:{state:!0}}}constructor(){super(),this._type=``,this._stage=null,this._id=``,this._speaks=``,this._onSignal=e=>{e.kind===`hide`?e.type===this._type&&this.requestUpdate():e.key===this._key&&(e.kind===`reconnect`?this._hass&&ro(this._hass,e.key,this._type):e.type===this._type&&(e.kind===`retry`?this._hass&&ro(this._hass,e.key,this._type):this._answer=U.get(e.key)?.get(e.type)??null))},this._onReload=()=>{!this._busy&&this._id&&(this._busy=!0,aa.add(this._id),oo(`reload`,this._id),co())},this._onHide=()=>{this._id&&(oa.add(this._id),oo(`hide`,this._id),eo({kind:`hide`,type:this._type}))},this.domain=``,this.version=``,this.name=``,this._answer=null,this._busy=!1,this._lang=`en`}get hass(){return this._hass}set hass(e){this._hass=e;let t=uo(e);t!==this._lang&&(this._lang=t),this._sync()}connectedCallback(){super.connectedCallback(),di.add(this._onSignal),this._sync()}disconnectedCallback(){super.disconnectedCallback(),di.delete(this._onSignal),this._key=void 0}_sync(){let e=this._hass;if(!e||!this.domain||!this.isConnected)return;let t=e.connection,n=typeof t==`object`&&t?t:sa,r=`${this.domain}/card_version`;if(n===this._key&&r===this._type)return;this._key=n,this._type=r,io(n);let i=U.get(n)?.get(r);i===void 0?ro(e,n,r):this._answer=i}willUpdate(e){e.has(`domain`)&&this._sync();let t=this._answer;e.has(`_answer`)&&t===this.version&&so(this._type),this._stage=this._computeStage(),this._id=this._stage&&t?`${this._type}@${t}`:``;let n=`${this._id}:${this._stage??``}`;this._id&&this._speaks!==n&&!ia.has(n)&&(ia.add(n),this._speaks=n),this.hidden=this._stage===null}_computeStage(){let e=this._answer;if(!e||!this._type||!lo(e,this.version))return null;let t=`${this._type}@${e}`;return oa.has(t)||ao(`hide`,t)?null:!aa.has(t)&&ao(`reload`,t)?`stuck`:`update`}render(){let e=this._answer;if(!this._stage||!e)return j;let t=ci[this._lang],n=this._stage===`stuck`,r=t.reload;n?r=t.hide:this._busy&&(r=t.reloading);let i=this._speaks===`${this._id}:${this._stage}`?`alert`:j;return k`<div class=${n?`banner stuck`:`banner`} lang=${this._lang}>
      <div class="body">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d=${n?ui:li}></path>
        </svg>
        <p class="message" role=${i}>${n?t.stuck:t.update(this.name,e)}</p>
      </div>
      <button
        class="action"
        type="button"
        aria-disabled=${this._busy?`true`:j}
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
}`}};customElements.get(si)||customElements.define(si,es);function ts(e,t){return t.preview||!e?j:k`<rz-version-banner-r3
    .hass=${e}
    .domain=${t.domain}
    .version=${t.version}
    .name=${t.name}
  ></rz-version-banner-r3>`}var ns=`ptMetro`,rs=`ptTram`,is=`ptBusCity`,as=`ptBusNight`,os=`ptTrainS`;function ss(e){switch(e){case ns:return`mdi:subway-variant`;case rs:return`mdi:tram`;case is:case as:return`mdi:bus`;case os:return`mdi:train`;default:return null}}var cs=.72,ls=.45;function us(e){if(e?.themes?.darkMode===!0)return`dark`;if(e?.themes?.darkMode===!1)return`light`}var ds=e=>Math.min(1,Math.max(0,e)),W=e=>e<=.04045?e/12.92:((e+.055)/1.055)**2.4,ec=e=>e<=.0031308?e*12.92:1.055*e**(1/2.4)-.055;function tc(e){let t=e.trim();if(!t||t.includes(`var(`))return null;let n=/^#[0-9a-f]{3,8}$/i.test(t)?t.slice(1):``;if(!n){let e=``;try{let n=document.createElement(`span`).style;n.color=t,e=n.color.trim()}catch{return null}let n=/^rgba?\(([^)]+)\)$/.exec(e);if(!n?.[1])return null;let[r,i,a]=n[1].split(/[,\s/]+/).filter(Boolean).map(Number);return r===void 0||i===void 0||a===void 0||![r,i,a].every(Number.isFinite)?null:[W(r/255),W(i/255),W(a/255)]}if((n.length===3||n.length===4)&&(n=Array.from(n.slice(0,3),e=>e+e).join(``)),n.length!==6&&n.length!==8)return null;let r=Number.parseInt(n.slice(0,6),16);return Number.isFinite(r)?[W((r>>16&255)/255),W((r>>8&255)/255),W((r&255)/255)]:null}function nc([e,t,n]){let r=Math.cbrt(.4122214708*e+.5363325363*t+.0514459929*n),i=Math.cbrt(.2119034982*e+.6806995451*t+.1073969566*n),a=Math.cbrt(.0883024619*e+.2817188376*t+.6299787005*n);return[.2104542553*r+.793617785*i-.0040720468*a,1.9779984951*r-2.428592205*i+.4505937099*a,.0259040371*r+.7827717662*i-.808675766*a]}function rc([e,t,n]){let r=(e+.3963377774*t+.2158037573*n)**3,i=(e-.1055613458*t-.0638541728*n)**3,a=(e-.0894841775*t-1.291485548*n)**3;return[4.0767416621*r-3.3077115913*i+.2309699292*a,-1.2684380046*r+2.6097574011*i-.3413193965*a,-.0041960863*r-.7034186147*i+1.707614701*a]}var ic=([e,t,n])=>`#`+[e,t,n].map(e=>Math.round(ds(ec(e))*255).toString(16).padStart(2,`0`)).join(``);function ac(e,t){if(t===void 0)return null;let n=tc(e);if(!n)return null;let[r,i,a]=nc(n),o=t===`dark`?Math.max(cs,r):Math.min(ls,r);if(o===r)return ic(n);let s=Math.hypot(i,a),c=Math.atan2(a,i),l=rc([o,s*Math.cos(c),s*Math.sin(c)]);return ic([ds(l[0]),ds(l[1]),ds(l[2])])}var G={show_station_name:{retro:!1,flap:!0},housing:{retro:!1,flap:!0},size:{retro:`regular`,flap:`small`},unit_caption:{retro:!1,flap:!0},station_bg:{retro:`default`,flap:`line`},show_platform:{retro:!0,flap:!0}},oc={retro:2},sc={LB:`WLB`,"25BR":`25B`};function cc(e){return sc[e]??e}var lc={exit:{kind:`svg`,viewBox:`0 0 36.29 29.04`,glyphPointsTo:`left`,labelKey:`icon_exit`,shapes:()=>at`
      <polygon points="31.29 0 18.99 0 13.99 0 13.99 5 13.99 10.31 18.99 10.31 18.99 5 31.29 5 31.29 24.04 18.99 24.04 18.99 18.44 13.99 18.44 13.99 24.04 13.99 29.04 18.99 29.04 31.29 29.04 36.29 29.04 36.29 24.04 36.29 5 36.29 0 31.29 0"/>
      <polygon points="24.22 12.38 7.65 12.38 12.5 7.53 6.85 7.53 0 14.37 6.85 21.23 12.51 21.23 12.51 21.23 7.66 16.38 24.22 16.38 24.22 12.38"/>
    `},"exit-access":{kind:`svg`,viewBox:`0 0 36.29 29.04`,glyphPointsTo:`right`,labelKey:`icon_exit_access`,shapes:()=>at`
      <polygon points="17.3 18.73 17.3 24.04 5 24.04 5 5 17.3 5 17.3 10.59 22.3 10.59 22.3 5 22.3 0 17.3 0 5 0 0 0 0 5 0 24.04 0 29.04 5 29.04 17.3 29.04 22.3 29.04 22.3 24.04 22.3 18.73 17.3 18.73"/>
      <circle cx="9.97" cy="8.73" r="1.05"/>
      <path d="M9.04,10.69h0v4.12h0c0,.36.5.66,1.12.66h3.48l1.2,2.87h1l-1.2-2.87-.39-.93h-2.97v-1.47h2.32s-.09-.68-.58-.68h-1.74v-1.7h0c0-.36-.5-.66-1.12-.66s-1.12.29-1.12.66Z"/>
      <path d="M11.67,18.74c1.04-.58,1.78-1.63,1.91-2.87h-.72c-.18,1.49-1.45,2.64-2.98,2.64-1.66,0-3.01-1.35-3.01-3.01,0-1.21.71-2.24,1.74-2.72v-.77c-1.43.52-2.45,1.89-2.45,3.49,0,2.05,1.67,3.72,3.72,3.72h6.32v-.48h-4.53Z"/>
      <polygon points="29.44 7.81 23.79 7.81 23.79 7.81 28.63 12.66 17.3 12.66 17.3 16.66 28.64 16.66 23.79 21.51 29.45 21.51 36.29 14.66 29.44 7.81"/>
    `},wc:{kind:`text`,text:`WC`,labelKey:`icon_wc`},escalator:{kind:`svg`,viewBox:`0 0 36.74 28.3`,labelKey:`icon_escalator`,shapes:()=>at`
      <polygon points="27.05 0 27.05 3.08 23.69 3.08 23.69 6.17 20.32 6.17 20.32 9.25 16.96 9.25 16.96 12.33 13.64 12.33 13.64 15.42 10.28 15.42 10.28 18.5 6.91 18.5 6.91 22.14 0 22.14 0 28.3 7.97 28.3 30.42 6.17 36.74 6.17 36.74 0 27.05 0"/>
    `},elevator:{kind:`svg`,viewBox:`0 0 24.01 36.69`,labelKey:`icon_elevator`,shapes:()=>at`
      <path d="M14.82,19.29h-5.63c-.37,0-.68.3-.68.68v5.15c0,.37.3.68.68.68s.68-.3.68-.68v-4.48h.42v12.32c0,.37.3.68.68.68s.68-.3.68-.68v-7.42h.73v7.42c0,.37.3.68.68.68s.68-.3.68-.68v-12.32h.42v4.48c0,.37.3.68.68.68s.68-.3.68-.68v-5.15c0-.37-.3-.68-.68-.68Z"/>
      <circle cx="12" cy="17.3" r="1.57"/>
      <path d="M22.6,14.1v21.18H1.41V14.1h21.18M24.01,12.68H0v24.01h24.01V12.68h0Z"/>
      <polygon points="11.11 4.94 6.17 0 1.23 4.94 1.23 7.6 5.23 3.61 5.23 11.48 7.11 11.48 7.11 3.61 11.11 7.6 11.11 4.94"/>
      <polygon points="12.9 6.54 17.84 11.48 22.78 6.54 22.78 3.87 18.78 7.87 18.78 0 16.9 0 16.9 7.87 12.9 3.87 12.9 6.54"/>
    `}},uc=[`mdi:exit-run`,`mdi:exit-to-app`,`mdi:door-open`,`mdi:stairs`],dc={"mdi:exit-run":{labelKey:`icon_mdi_exit_run`,glyphPointsTo:`right`},"mdi:exit-to-app":{labelKey:`icon_mdi_exit_to_app`,glyphPointsTo:`right`},"mdi:door-open":{labelKey:`icon_mdi_door_open`},"mdi:stairs":{labelKey:`icon_mdi_stairs`}};function el(e,t){let n=lc[e];if(n.kind===`text`)return k`<span class="retro-station-header__tile" role="img" aria-label=${t.ariaLabel}>
      <span class="retro-station-header__monogram" aria-hidden="true">${n.text}</span>
    </span>`;let r=t.flipX?`retro-station-header__icon retro-station-header__icon--flip-x`:`retro-station-header__icon`;return k`<span class="retro-station-header__tile" role="img" aria-label=${t.ariaLabel}>
    <svg
      class=${r}
      viewBox=${n.viewBox}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >${n.shapes()}</svg>
  </span>`}function tl(e,t){return typeof e==`boolean`?e:t}function K(e,t,n){return e.has(t)?t:n}var nl=/* @__PURE__ */ new Set([`small`,`medium`,`regular`]),rl=/* @__PURE__ */ new Set([`default`,`white`,`black`]),il=/* @__PURE__ */ new Set([`classic`,`warm`,`pixel`]),al=/* @__PURE__ */ new Set([`auto`,`left`,`right`]),ol=/* @__PURE__ */ new Set([`none`,`regular`,`accessible`,...uc]);function sl(e,t,n){if(typeof e!=`string`)return;let r=n?e.trim().slice(0,t):e.slice(0,t);return r.length>0?r:void 0}function cl(e,t){if(!Array.isArray(e))return;let{maxCount:n,truncateTo:r,accept:i}=t,a=e.filter(e=>typeof e==`string`).map(e=>r===void 0?e.trim():e.trim().slice(0,r)).filter(e=>e.length>0&&(i===void 0||i(e))).slice(0,n);return a.length>0?a:void 0}var ll=/^[a-z0-9_-]+:[a-z0-9_-]+$/i,ul=64;function dl(e){if(!e||typeof e!=`object`)return;let t=e,n={},r=K(ol,t.exit,`none`);r!==`none`&&(n.exit=r);let i=sl(t.text,64,!0);i!==void 0&&(n.text=i),t.show_wc===!0&&(n.show_wc=!0),t.show_escalator===!0&&(n.show_escalator=!0),t.show_elevator===!0&&(n.show_elevator=!0),t.show_clock===!0&&(n.show_clock=!0),t.show_date===!0&&(n.show_date=!0);let a=cl(t.chips,{truncateTo:16,maxCount:6});a!==void 0&&(n.chips=a);let o=cl(t.extra_icons,{maxCount:3,accept:e=>ll.test(e)&&e.length<=ul});if(o!==void 0&&(n.extra_icons=o),Object.keys(n).length===0)return;let s=sl(t.date_format,32,!1);return s!==void 0&&(n.date_format=s),n}function eu(e,t){let n={};if(!e||typeof e!=`object`)return n;for(let[r,i]of Object.entries(e))t.has(r)||(n[r]=i);return n}function tu(e){if(!e||typeof e!=`object`)return;let t={};for(let[n,r]of Object.entries(e)){let e=typeof r==`number`?r:typeof r==`string`?Number(r):NaN;if(!Number.isFinite(e)||e<0||e>120){console.warn(`[wiener-linien-austria] walk_times["${n}"] = ${JSON.stringify(r)} is not a finite number in 0..120 — dropping`);continue}let i=n.split(`|`),a=i.length>=3?`${i[0]}|${i[1]}`:n,o=Math.round(e),s=t[a];t[a]=s===void 0?o:Math.max(s,o)}return Object.keys(t).length?t:void 0}function nu(e){if(!e||typeof e!=`object`)return;let t={};for(let[n,r]of Object.entries(e)){if(typeof n!=`string`||!n.length)continue;let e=n.toUpperCase();r===`H`||r===`R`?t[e]=r:r!==void 0&&r!==``&&r!==`Both`&&console.warn(`[wiener-linien-austria] line_directions["${n}"] = ${JSON.stringify(r)} is not "H" / "R" / "Both" — dropping`)}return Object.keys(t).length?t:void 0}var ru=/* @__PURE__ */ new Set(/* @__PURE__ */ `type.entity.direction.line.lines.line_directions.show_platform.platform_side.show_station_name.station_bg.size.style.flicker.bloom.wheelchair_race.accessibility_only.message_ticker.message_text.walk_times.show_header.header_left.header_right.show_line_pill.line_pill.line_stripe.housing.show_unit`.split(`.`));function iu(e){return e===`both`?void 0:e}function au(e){return Array.isArray(e.lines)?e.lines.filter(e=>typeof e==`string`&&e.length>0):typeof e.line==`string`&&e.line?[e.line]:void 0}function ou(e){let t=e.direction===`R`||e.direction===`both`?e.direction:`H`,n=au(e),r=nu(e.line_directions);return{...eu(e,ru),type:e.type||`custom:wiener-linien-austria-retro-card`,entity:typeof e.entity==`string`&&e.entity.startsWith(`sensor.`)?e.entity:void 0,direction:t,line:n?.[0],lines:n?.length?n:void 0,line_directions:r,show_platform:tl(e.show_platform,G.show_platform.retro),platform_side:K(al,e.platform_side,`auto`),show_station_name:tl(e.show_station_name,G.show_station_name.retro),station_bg:K(rl,e.station_bg,G.station_bg.retro),size:K(nl,e.size,G.size.retro),style:K(il,e.style,`classic`),flicker:e.flicker===!0,bloom:e.bloom===!0,wheelchair_race:e.wheelchair_race===!0,accessibility_only:e.accessibility_only===!0,message_ticker:e.message_ticker===!0,message_text:typeof e.message_text==`string`&&e.message_text.trim()?e.message_text.slice(0,160):void 0,walk_times:tu(e.walk_times),show_header:e.show_header===!0,header_left:dl(e.header_left),header_right:dl(e.header_right),show_line_pill:e.show_line_pill===void 0?e.line_pill===!0:e.show_line_pill===!0,line_stripe:e.line_stripe===!0,housing:tl(e.housing,G.housing.retro),show_unit:tl(e.show_unit,G.unit_caption.retro)}}function su(e,t,n={},r=`var(--primary-color)`){let i=e.toUpperCase();if(t[i]!==void 0)return{background:t[i]};if(/^N\d/.test(i))return{background:ur,color:dr};let a=n[e]??n[i];return a?.bg?a.fg?{background:`#${a.bg}`,color:`#${a.fg}`}:{background:`#${a.bg}`}:{background:r}}function cu(e,t,n={},r,i=`var(--primary-color)`){let a=su(e,t,n,i);return{fill:a.background,ink:a.color,text:ac(a.background,r)??void 0}}function lu(e,t){return`${e}|${t}`}function uu(e){if(!Array.isArray(e))return`H`;let t=e,n=t.some(e=>e.direction===`H`),r=t.some(e=>e.direction===`R`);return!n&&r?`R`:`H`}function du(e){let t=[],n=/* @__PURE__ */ new Set;for(let r of e?.departures??[]){let e=r.direction??``,i=`${r.line}|${e}|${r.towards}`;n.has(i)||(n.add(i),t.push({line:r.line,direction:e,towards:r.towards,type:r.type}))}return t.sort((e,t)=>e.line===t.line?e.towards.localeCompare(t.towards):e.line.localeCompare(t.line)),t}function ed(e){let t=/* @__PURE__ */ new Map;for(let n of e?.departures??[]){let e=n.direction??``,r=lu(n.line,e),i=t.get(r);i||(i={line:n.line,direction:e,type:n.type,termini:[]},t.set(r,i)),n.towards&&!i.termini.includes(n.towards)&&i.termini.push(n.towards)}let n=Array.from(t.values());return n.sort((e,t)=>e.line===t.line?e.direction.localeCompare(t.direction):e.line.localeCompare(t.line)),n}function td(e,t){if(!e.length)return t.full;let n=e.slice(0,3).join(` / `),r=e.length>3?` +${e.length-3}`:``;return`${t.short}: ${n}${r}`}function nd(e,t){let n=/* @__PURE__ */ new Set;for(let r of e?.tracked_line_keys??[]){let[e,i]=r.split(`|`,2);t&&e!==t||(i===`H`||i===`R`)&&n.add(i)}if(n.size===0)for(let r of e?.departures??[])t&&r.line!==t||(r.direction===`H`||r.direction===`R`)&&n.add(r.direction);let r=[...n];return{available:n,unknown:n.size===0,oneWay:n.size===1?r[0]??null:null}}function rd(e,t){if(t.size===0)return[...e];let n=e.filter(e=>t.has(e));for(let e of t)n.includes(e)||n.push(e);return n}function id(e){if(e?.tracked_lines?.length)return V(e.tracked_lines);let t=/* @__PURE__ */ new Set;if(e?.lines_at_stop?.length)for(let n of e.lines_at_stop)t.add(n);for(let n of e?.departures??[])n.line&&t.add(n.line);return V(t)}function ad(e,t){let{lines:n,direction:r,line_directions:i,walk_times:a,accessibility_only:o}=t,s=n&&n.length?new Set(n.map(cc)):null;return e.filter(e=>{if(s&&!s.has(e.line))return!1;let t=i?.[e.line]??r;if(t&&e.direction!==t)return!1;if(a){let t=a[lu(e.line,e.direction??``)];if(typeof t==`number`&&e.countdown<t)return!1}return!(o&&!e.barrier_free)})}function od(e,t){let{lines:n,picked:r,lineDirections:i,stopDirection:a}=t,o=e=>i[e]??a,s=ed(e).filter(e=>{if(r.size>0&&!r.has(e.line))return!1;let t=o(e.line);return!t||e.direction===t}),c=new Set(s.map(e=>e.line)),l=rd(n,r),u=[];for(let e of l){if(c.has(e))continue;let t=o(e);for(let n of t?[t]:[`H`,`R`])u.push({line:e,direction:n,type:``,termini:[]})}return V([...s,...u],(e,t)=>e.line===t.line?e.direction.localeCompare(t.direction):e.line.localeCompare(t.line))}function sd(e,t){let n=Array.isArray(t.departures)?t.departures:[],r=ad(n,{direction:iu(e.direction),lines:e.lines,line_directions:e.line_directions,walk_times:e.walk_times,accessibility_only:e.accessibility_only}),i=r.slice(0,oc.retro),a=i.find(e=>e.platform)?.platform??null,o=e.show_platform?a:null,s;switch(e.platform_side){case`left`:s=!0;break;case`right`:s=!1;break;default:s=o===`2`}let c=(i[0]?.type??``)===ns;return{rows:i,matching:r,departures:n,platform:o,gleisLeft:s,platformLabelKey:c?`gleis`:`steig`,stopName:t.stop_name||t.friendly_name||``}}function cd(e,t,n,r){if(t.length===0)return r>0?`stale_feed`:n?`betriebsschluss`:`loading`;let i=e.lines?.length?new Set(e.lines.map(cc)):null,a=i?t.filter(e=>i.has(e.line)):t;if(a.length===0)return`no_data_wrong_line`;let o=e.direction===`both`?void 0:e.direction;return a.some(t=>{let n=e.line_directions?.[t.line]??o;return!n||t.direction===n})?`no_data`:`no_data_wrong_direction`}function ld(e,t){return!Number.isFinite(e)||!Number.isFinite(t)||e<=0||t<=0?null:Math.max(1,Math.round(e/t))}function ud(e){return nf(e,e=>typeof e.diva==`number`&&Array.isArray(e.departures)&&!!e.next_by_line&&typeof e.next_by_line==`object`)}function dd(e,t=[]){let n=ud(e),r=n.filter(e=>t.includes(e)),i=r.length>0?r:n;return i.find(t=>((e?.states[t]?.attributes)?.departures?.length??0)>0)??i[0]}function ef(e,t=[]){let n=new Set(ud(e));for(let e of t)e&&n.add(e);return V(n)}function tf(e,t){return t.length>0&&t.every(t=>function(e,t){let n=e?.states?.[t];return n?n.state===`unavailable`||!!n.attributes?.connection_lost_since:!1}(e,t))}function nf(e,t){if(!e)return[];let n=[];for(let[r,i]of Object.entries(e.states??{}))r.startsWith(`sensor.`)&&t(i?.attributes??{})&&n.push(r);return n.sort(),n}var rf=`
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
`,af=`wl-austria-fonts`;function of(){if(typeof document>`u`||document.getElementById(af))return;let e=document.createElement(`style`);e.id=af,e.textContent=rf,document.head.appendChild(e)}var sf=`Europe/Vienna`,cf=new Intl.DateTimeFormat(`en-GB`,{year:`numeric`,month:`2-digit`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`,second:`2-digit`,hourCycle:`h23`,timeZone:sf});function lf(e){let t={};for(let n of cf.formatToParts(e))t[n.type]=n.value;return t}function uf(e){if(!e)return null;let t=Date.parse(e);if(!Number.isFinite(t))return null;let n=lf(t);return`${n.hour}:${n.minute}`}function df(e,t,n=`de`){if(!t)return``;let r=n===`en`?`en-GB`:`de-AT`,i=t=>e.toLocaleDateString(r,{...t,timeZone:sf}),a=lf(e),o=e=>a[e]??``,s=e=>String(Number(a[e])),c=()=>(Number(a.hour)+11)%12+1,l=``,u=0;for(;u<t.length;){let e=t[u];if(e===`\\`&&u+1<t.length)l+=t[u+1],u+=2;else{switch(e){case`d`:l+=o(`day`);break;case`j`:l+=s(`day`);break;case`D`:l+=i({weekday:`short`});break;case`l`:l+=i({weekday:`long`});break;case`m`:l+=o(`month`);break;case`n`:l+=s(`month`);break;case`M`:l+=i({month:`short`});break;case`F`:l+=i({month:`long`});break;case`Y`:l+=o(`year`);break;case`y`:l+=o(`year`).slice(-2);break;case`H`:l+=o(`hour`);break;case`G`:l+=s(`hour`);break;case`h`:l+=String(c()).padStart(2,`0`);break;case`g`:l+=String(c());break;case`i`:l+=o(`minute`);break;case`s`:l+=o(`second`);break;default:l+=e??``}u++}}return l}function ep(e,t,n){if(!e||!t)return null;let r=Date.parse(e);return Number.isFinite(r)?df(new Date(r),t,n):null}function tp(e,t,n,r,i){var a;let o=j;if(e.exit===`regular`||e.exit===`accessible`){let n=e.exit===`regular`?`exit`:`exit-access`;o=el(n,{ariaLabel:r(`header.${lc[n].labelKey}`),flipX:lc[n].glyphPointsTo!==t})}else if(e.exit&&typeof(a=e.exit)==`string`&&a in dc){let n=dc[e.exit];o=function(e,t){let n=t.flipX?`retro-station-header__mdi retro-station-header__mdi--flip-x`:`retro-station-header__mdi`;return k`<span class="retro-station-header__tile retro-station-header__tile--mdi" role="img" aria-label=${t.ariaLabel}>
    <ha-icon class=${n} icon=${e}></ha-icon>
  </span>`}(e.exit,{ariaLabel:r(`header.${n.labelKey}`),flipX:n.glyphPointsTo!==void 0&&n.glyphPointsTo!==t})}let s=e.text?k`<span class="retro-station-header__text">${e.text}</span>`:j,c=e=>el(e,{ariaLabel:r(`header.${lc[e].labelKey}`)}),l=e.show_wc?c(`wc`):j,u=e.show_escalator?c(`escalator`):j,d=e.show_elevator?c(`elevator`):j,f=(e.extra_icons??[]).map(e=>function(e,t){return k`<span class="retro-station-header__tile retro-station-header__tile--mdi" role="img" aria-label=${t}>
    <ha-icon class="retro-station-header__mdi" icon=${e}></ha-icon>
  </span>`}(e,e)),p=[...f].reverse(),m=(e.chips??[]).map(e=>k`<span class="retro-station-header__chip">${e}</span>`),h=[...m].reverse(),g=e.show_clock?uf(n):null,_=g?k`<span
        class="retro-station-header__chip retro-station-header__chip--clock"
      >
        <ha-icon
          class="retro-station-header__chip-icon"
          icon="mdi:clock-outline"
        ></ha-icon>
        <span>${g}</span>
      </span>`:j,v=e.show_date?ep(n,e.date_format??`d.m.Y`,i):null,y=v?k`<span
        class="retro-station-header__chip retro-station-header__chip--date"
        >${v}</span
      >`:j;return t===`left`?k`${o}${s}${d}${u}${l}${f}${m}${y}${_}`:k`${_}${y}${h}${p}${l}${u}${d}${s}${o}`}function np(e){let{left:t,right:n,serverTime:r,t:i,lang:a}=e;return!t&&!n?j:k`
    <div class="retro-station-header" role="group">
      <div class="retro-station-header__side retro-station-header__side--left">
        ${t?tp(t,`left`,r,i,a):j}
      </div>
      <div class="retro-station-header__side retro-station-header__side--right">
        ${n?tp(n,`right`,r,i,a):j}
      </div>
    </div>
  `}var rp=[[`A`,`A`,`B`],[`B`,`B`,`A`],[`A`,`B`,`B`],[`B`,`A`,`A`],[`A`,`B`,`A`],[`B`,`A`,`B`]],ip=2400,ap=2700,op=[200,250],sp=[200,500],cp=[500,900],lp=.4,up=.3,dp=112,em=5,tm=16,nm=.25,rm=.22,im=3,am=.35,om=.45,sm=[.1,.42],cm=[.86,1],lm=[.25,.5,.75],q=48,um=1800,dm=6500,eh=.05,th=e=>e<0?0:e>1?1:e,nh=e=>{let t=th(e);return t*t*(3-2*t)},rh=(e,t,n)=>nh((e-t)/(n-t));function ih(){let e=e=>e>=rm?1:nm+.75*nh(e/rm),t=[0];for(let n=1;n<=q;n+=1){let r=(n-1)/q,i=n/q;t.push(t[n-1]+(e(r)+e(i))/2/q)}let n=t[q];return t.map(e=>e/n)}function ah(e){let t=e.map(e=>e===`A`?1:-1),n=[];for(let e=0;e+1<t.length;e+=1)t[e+1]!==t[e]&&n.push({centre:(lm[e]+lm[e+1])/2,delta:t[e+1]-t[e]});let r=om/2,i=[];for(let e=0;e<=q;e+=1){let a=e/q,o=t[0];for(let e of n)o+=e.delta*nh((a-e.centre+r)/om);let s=rh(a,sm[0],sm[1])*(1-rh(a,cm[0],cm[1]));i.push(o*s)}return i}function oh(e,t,n){let r=Math.min(...n),i=im;for(let n=0;n<q;n+=1){let a=Math.abs(e[n+1]-e[n]);if(a<=0)continue;let o=r*(t[n+1]-t[n]);i=Math.min(i,am*o/a)}return Math.max(0,i)}function sh(e,t){if(e[0].xCqw>=t)return 0;for(let n=1;n<e.length;n+=1){let r=e[n-1],i=e[n];if(i.xCqw>=t){let e=(t-r.xCqw)/(i.xCqw-r.xCqw);return r.offset+e*(i.offset-r.offset)}}return 1}function ch(e){let t=(e,t)=>e+Math.random()*(t-e),n=Math.random()<.5?`A`:`B`,r=Math.random()<up?n===`A`?`B`:`A`:n,i=rp.filter(e=>e[2]===r),a=i[Math.floor(Math.random()*i.length)],o=Math.random(),s=o<lp?t(op[0],op[1]):o<.75?t(sp[0],sp[1]):t(cp[0],cp[1]),c=t(ip,ap),l=c+s,u={A:n===`A`?c:l,B:n===`B`?c:l},d=e.finishCqw,f={A:e.a,B:e.b},p=e=>Math.max(dp+t(-5,em)-e,tm,d+tm-e),m={A:p(f.A),B:p(f.B)},h=ih(),g=ah(a),_=oh(g,h,[m.A,m.B]),v=e=>{let t=f[e],n=m[e],r=e===`A`?1:-1,i=[];for(let e=0;e<=q;e+=1)i.push({offset:e/q,xCqw:t+n*h[e]+r*_*g[e]});let a=sh(i,d),o=Math.min(dm,Math.max(um,u[e]/Math.max(a,eh)));return{startCqw:t,durationMs:o,crossMs:o*a,samples:i}},y=v(`A`),b=v(`B`);return{winner:y.crossMs<=b.crossMs?`A`:`B`,winnerCrossT:Math.min(y.crossMs,b.crossMs),tracks:{A:y,B:b}}}var lh=o`:host {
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
}`,uh=o`:host {
--wl-sunken: color-mix(in srgb, var(--primary-text-color) 3%, var(--card-background-color));
--wl-hover: color-mix(in srgb, var(--primary-text-color) 6%, transparent);
--wl-ripple: color-mix(in srgb, var(--primary-color) 14%, transparent);
}`,dh=o`:host {
--wl-signage-housing: #0d0d0d;
--wl-signage-selected: #171717;
--wl-signage-outline: #3a3a3a;
--wl-signage-chip: #2a2a2a;
--wl-signage-ink: #f2f2f2;
}
.wl-strip {
display: flex;
flex-direction: column;
gap: 10px;
padding: 8px 0 4px;
}
.wl-strip-bar {
display: flex;
gap: 6px;
padding: 8px;
border-radius: 10px;
background: var(--wl-signage-housing);
border: 1px solid var(--divider-color);
}
.wl-zone {
flex: 1;
min-width: 0;
display: flex;
align-items: center;
min-height: 44px;
padding: 6px 8px;
border-radius: 6px;
border: 1px dashed var(--wl-signage-outline);
background: transparent;
cursor: pointer;
}
.wl-zone--selected {
border: 2px solid var(--primary-color);
background: var(--wl-signage-selected);
}
.wl-zone:focus-visible {
outline: 2px solid var(--primary-color);
outline-offset: 2px;
}
.wl-zone-tokens {
display: flex;
flex-wrap: wrap;
gap: 5px;
align-items: center;
width: 100%;
}
.wl-zone--right .wl-zone-tokens {
justify-content: flex-end;
}
.wl-token {
display: flex;
align-items: center;
height: 22px;
padding: 0 6px;
border-radius: 3px;
color: var(--wl-signage-ink);
font-size: 0.6875rem;
font-weight: 400;
line-height: 1;
white-space: nowrap;
forced-color-adjust: none;
}
.wl-token ha-icon {
--mdc-icon-size: 16px;
}
.wl-token--chip {
background: var(--wl-signage-chip);
}
.wl-strip-switch {
display: flex;
align-items: center;
gap: 8px;
}
.wl-seg {
display: flex;
gap: 4px;
padding: 3px;
background: var(--secondary-background-color);
border-radius: 8px;
}
.wl-seg-btn {
border: 0;
cursor: pointer;
padding: 8px 12px;
min-height: 34px;
border-radius: 6px;
background: transparent;
color: var(--secondary-text-color);
font-size: 0.78125rem;
font-weight: 500;
line-height: 1.2;
}
.wl-seg-btn[aria-pressed="true"] {
background: var(--card-background-color);
color: var(--primary-color);
box-shadow: 0 1px 2px rgba(0, 0, 0, 0.14);
}
.wl-seg-btn:focus-visible {
outline: 2px solid var(--primary-color);
outline-offset: 2px;
}
.wl-slot {
display: flex;
flex-direction: column;
gap: 12px;
padding: 12px;
border: 1px solid var(--primary-color);
border-radius: 10px;
background: var(--wl-sunken);
}
.wl-pict-grid,
.wl-tray {
display: flex;
flex-wrap: wrap;
gap: 6px;
}
.wl-pict {
width: 44px;
height: 44px;
display: flex;
align-items: center;
justify-content: center;
border: 1px solid var(--divider-color);
border-radius: 8px;
background: var(--card-background-color);
color: var(--primary-text-color);
cursor: pointer;
}
.wl-pict ha-icon,
.wl-tray-btn ha-icon,
.wl-pill ha-icon {
--mdc-icon-size: 18px;
}
.wl-pict[aria-pressed="true"],
.wl-tray-btn[aria-pressed="true"] {
border-color: var(--primary-color);
background: var(--wl-ripple);
color: var(--primary-color);
}
.wl-pict:hover,
.wl-tray-btn:hover {
background: var(--wl-hover);
}
.wl-pict:focus-visible,
.wl-tray-btn:focus-visible,
.wl-pill-x:focus-visible,
.wl-text:focus-visible {
outline: 2px solid var(--primary-color);
outline-offset: 2px;
}
.wl-tray-btn {
display: flex;
align-items: center;
gap: 6px;
min-height: 44px;
padding: 0 12px;
border: 1px solid var(--divider-color);
border-radius: 8px;
background: var(--card-background-color);
color: var(--primary-text-color);
font-size: 0.78125rem;
font-weight: 500;
line-height: 1;
cursor: pointer;
}
.wl-text {
width: 100%;
box-sizing: border-box;
min-height: 44px;
padding: 0 12px;
border: 1px solid var(--divider-color);
border-radius: 8px;
background: var(--card-background-color);
color: var(--primary-text-color);
font-size: 0.8125rem;
line-height: 1.4;
}
.wl-pill {
display: flex;
align-items: center;
gap: 6px;
min-height: 36px;
padding: 0 6px 0 11px;
border: 1px solid var(--divider-color);
border-radius: 18px;
background: var(--card-background-color);
color: var(--primary-text-color);
font-size: 0.78125rem;
line-height: 1;
}
.wl-pill-x {
width: 24px;
height: 24px;
display: flex;
align-items: center;
justify-content: center;
border: 0;
border-radius: 12px;
background: var(--wl-hover);
color: var(--secondary-text-color);
cursor: pointer;
}
.wl-pill-x ha-icon {
--mdc-icon-size: 14px;
}
@media (forced-colors: active) {
.wl-strip-bar,
.wl-zone {
forced-color-adjust: none;
}
.wl-strip-bar {
outline: 1px solid CanvasText;
}
.wl-seg-btn[aria-pressed="true"]:not(:focus-visible),
.wl-pict[aria-pressed="true"]:not(:focus-visible),
.wl-tray-btn[aria-pressed="true"]:not(:focus-visible) {
outline: 2px solid Highlight;
outline-offset: -2px;
}
}`;function eg(e,t,n){let r=(t,r)=>{let i=t.key===`ArrowRight`?1:t.key===`ArrowLeft`?-1:0;if(!i)return;t.preventDefault();let a=(r+i+e.length)%e.length,o=e[a];if(!o)return;n(o.key);let s=t.currentTarget.parentElement?.children[a];s instanceof HTMLElement&&s.focus()};return k`
    <div class="wl-tabs" role="tablist">
      ${e.map((e,i)=>k`<button
          type="button"
          class="wl-tab"
          role="tab"
          id=${`wl-tab-${e.key}`}
          aria-selected=${t===e.key?`true`:`false`}
          aria-controls=${t===e.key?`wl-panel-${e.key}`:j}
          tabindex=${t===e.key?`0`:`-1`}
          @click=${()=>n(e.key)}
          @keydown=${e=>r(e,i)}
        >
          <span class="wl-tab-label">${e.label}</span>
          <span class="wl-tab-underline" aria-hidden="true"></span>
        </button>`)}
    </div>
  `}function tg(e,t){return k`
    <div
      class=${e===`stops`?`wl-panel wl-panel--stops`:`wl-panel`}
      role="tabpanel"
      id=${`wl-panel-${e}`}
      aria-labelledby=${`wl-tab-${e}`}
    >
      ${t}
    </div>
  `}function ng(e,t){return k`
    <section class="wl-section">
      <header class="wl-section-header">
        <span class="wl-section-title">${e.title}</span>
        ${e.hint?k`<span class="wl-section-hint">${e.hint}</span>`:j}
      </header>
      <div class="wl-section-body">${t}</div>
    </section>
  `}function rg(e){return ng(e,k`<ha-form
      .hass=${e.hass}
      .data=${e.data}
      .schema=${e.schema}
      .computeLabel=${e.computeLabel}
      .computeHelper=${e.computeHelper}
      @value-changed=${t=>{t.stopPropagation(),e.onChange(t.detail.value)}}
    ></ha-form>`)}function ig(e,t){let n={hassLanguage:t};return{t:t=>H(`${e}.${t}`,n),et:t=>{let r=`${e}.editor.${t}`,i=H(r,n);if(i!==r)return i;let a=`common.editor.${t}`,o=H(a,n);return o===a?t:o}}}
/**
* @license
* Copyright 2020 Google LLC
* SPDX-License-Identifier: BSD-3-Clause
*/var ag=dn(class extends er{constructor(e){if(super(e),e.type!==R.PROPERTY&&e.type!==R.ATTRIBUTE&&e.type!==R.BOOLEAN_ATTRIBUTE)throw Error("The `live` directive is not allowed on child or event bindings");if(!nr(e))throw Error("`live` bindings can only contain a single expression")}render(e){return e}update(e,[t]){if(t===A||t===j)return t;let n=e.element,r=e.name;if(e.type===R.PROPERTY){if(t===n[r])return A}else if(e.type===R.BOOLEAN_ATTRIBUTE){if(!!t===n.hasAttribute(r))return A}else if(e.type===R.ATTRIBUTE&&n.getAttribute(r)===t+``)return A;return ir(e),t}});function J(e){e.key!==`Escape`&&e.key!==`Tab`&&e.stopPropagation()}function og(e,t){let n=e.trim(),r=n===``?NaN:Number(n);return n!==``&&!Number.isFinite(r)&&console.warn(`[wiener-linien-austria] walk-time "${e}" for ${t} is not a number — clearing`),Number.isFinite(r)&&r>0?Math.min(120,Math.max(1,Math.round(r))):null}function sg(e,t,n){let r=t.et(n);return r===n?e?.localize?.(`ui.panel.lovelace.editor.card.generic.${n}`)||n:r}function cg(e,t,n){let r=n?.[t];if(r!==void 0)return r;let i=`${t}_helper`,a=e.et(i);return a===i?void 0:a}var lg=[{key:`show_wc`,icon:`mdi:human-male-female`,labelKey:`show_wc_short`},{key:`show_escalator`,icon:`mdi:escalator`,labelKey:`show_escalator_short`},{key:`show_elevator`,icon:`mdi:elevator`,labelKey:`show_elevator_short`},{key:`show_clock`,icon:`mdi:clock-outline`,labelKey:`show_clock_short`},{key:`show_date`,icon:`mdi:calendar`,labelKey:`show_date_short`}],ug=[{value:`regular`,icon:`mdi:exit-run`,labelKey:`header_exit_regular`},{value:`accessible`,icon:`mdi:wheelchair-accessibility`,labelKey:`header_exit_accessible`},...uc.map(e=>({value:e,icon:e,labelKey:dc[e].labelKey})),{value:`none`,icon:`mdi:close-circle-outline`,labelKey:`header_exit_none`}];function dg(e,t,n){let r=[];if(!e)return[{label:t,kind:`text`,name:t}];if(e.exit&&e.exit!==`none`){let t=ug.find(t=>t.value===e.exit);r.push({label:``,icon:t?.icon??e.exit,kind:`icon`,name:t?n(t.labelKey):e.exit})}e.text&&r.push({label:e.text,kind:`text`,name:e.text});for(let t of lg)e[t.key]&&r.push({label:``,icon:t.icon,kind:`icon`,name:n(t.labelKey)});for(let t of e.extra_icons??[])r.push({label:``,icon:t,kind:`icon`,name:t});for(let t of e.chips??[])r.push({label:t,kind:`chip`,name:t});return r.length||r.push({label:t,kind:`text`,name:t}),r}function e_(e,t){let n=(e.selected===`header_left`?e.left:e.right)??{},r=e.et(`header_slot_empty`),i=(n,r)=>t.patch(e.selected,n,r);return k`
    <div class="wl-strip">
      <div class="wl-strip-bar" role="group" aria-label=${e.et(`header_bar_aria`)}>
        ${t_(`header_left`,e,t,r)}
        ${t_(`header_right`,e,t,r)}
      </div>

      <div class="wl-strip-switch">
        <span class="wl-note wl-label--grow">${e.et(`header_pick_side_hint`)}</span>
        <div class="wl-seg" role="group" aria-label=${e.et(`header_side_aria`)}>
          ${[`header_left`,`header_right`].map(n=>k`<button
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
            ${ug.map(t=>{let r=(n.exit??`none`)===t.value,a=e.et(t.labelKey);return k`<button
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
            @keydown=${J}
            @keyup=${J}
            @keypress=${J}
            @change=${e=>i(`text`,e.target.value.trim()||void 0)}
          />
        </div>

        <div class="wl-group">
          <span class="wl-label">${e.et(`header_amenities`)}</span>
          <div class="wl-tray">
            ${lg.map(t=>{let r=!!n[t.key],a=e.et(t.labelKey);return k`<button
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
          ${n.show_date?k`<input
                type="text"
                class="wl-text"
                maxlength=${32}
                .value=${n.date_format??``}
                aria-label=${e.et(`date_format`)}
                placeholder=${e.et(`date_format_placeholder`)}
                @keydown=${J}
                @keyup=${J}
                @keypress=${J}
                @change=${e=>i(`date_format`,e.target.value.trim()||void 0)}
              />`:j}
        </div>

        ${n_(n,e,i)}
      </div>
    </div>
  `}function t_(e,t,n,r){let i=e===`header_left`?t.left:t.right,a=t.selected===e,o=dg(i,r,t.et),s=t.et(e===`header_left`?`header_left`:`header_right`);return k`<button
    type="button"
    class=${z({"wl-zone":!0,"wl-zone--selected":a,"wl-zone--right":e===`header_right`})}
    aria-pressed=${a?`true`:`false`}
    aria-label=${`${s}: ${o.map(e=>e.name).join(`, `)}`}
    @click=${()=>n.selectSide(e)}
  >
    <span class="wl-zone-tokens">
      ${o.map(e=>k`<span
          class=${z({"wl-token":!0,"wl-token--chip":e.kind===`chip`})}
          >${e.icon?k`<ha-icon icon=${e.icon} aria-hidden="true"></ha-icon>`:e.label}</span
        >`)}
    </span>
  </button>`}function n_(e,t,n){let r=e.chips??[],i=e.extra_icons??[];return k`
    <div class="wl-group">
      <span class="wl-label"
        >${t.et(`header_chips_and_icons`).replace(`{chips}`,`6`).replace(`{icons}`,`3`)}</span
      >
      <div class="wl-tray">
        ${i.map((e,r)=>k`<span class="wl-pill">
            <ha-icon icon=${e} aria-hidden="true"></ha-icon>
            <button
              type="button"
              class="wl-pill-x"
              aria-label=${t.et(`remove_icon_aria`).replace(`{icon}`,e)}
              @click=${()=>n(`extra_icons`,r_(i,r))}
            >
              <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
            </button>
          </span>`)}
        ${r.map((e,i)=>k`<span class="wl-pill">
            ${e}
            <button
              type="button"
              class="wl-pill-x"
              aria-label=${t.et(`remove_chip_aria`).replace(`{chip}`,e)}
              @click=${()=>n(`chips`,r_(r,i))}
            >
              <ha-icon icon="mdi:close" aria-hidden="true"></ha-icon>
            </button>
          </span>`)}
      </div>

      ${i.length<3?k`<ha-icon-picker
            .value=${ag(``)}
            .label=${t.et(`add_icon`)}
            @value-changed=${e=>{let t=e.detail?.value;t&&n(`extra_icons`,[...i,t].slice(0,3))}}
          ></ha-icon-picker>`:j}
      ${r.length<6?k`<input
            type="text"
            class="wl-text"
            maxlength=${16}
            aria-label=${t.et(`add_chip`)}
            placeholder=${t.et(`add_chip`)}
            @keydown=${e=>{if(J(e),e.key!==`Enter`)return;let t=e.target,i=t.value.trim();i&&(n(`chips`,[...r,i].slice(0,6)),t.value=``)}}
            @keyup=${J}
            @keypress=${J}
          />`:j}
    </div>
  `}function r_(e,t){let n=e.filter((e,n)=>n!==t);return n.length?n:void 0}function i_(e){return ng({title:e.et(`section_header`),hint:e.et(`section_header_hint`)},k`
      <ha-form
        .hass=${e.hass}
        .data=${{show_header:e.showHeader}}
        .schema=${[{name:`show_header`,selector:{boolean:{}}}]}
        .computeLabel=${e.computeLabel}
        .computeHelper=${e.computeHelper}
        @value-changed=${t=>{t.stopPropagation(),e.onChange(t.detail.value)}}
      ></ha-form>
      ${e.showHeader?e_({left:e.left,right:e.right,selected:e.selected,et:e.et},{selectSide:e.selectSide,patch:(t,n,r)=>e.onChange({[t]:function(e,t,n){let r={...e,[t]:n};return n===void 0&&delete r[t],r}(e.currentSide(t),n,r)})}):j}
    `)}function a_(e){return{background:e.fill,...e.ink?{"--wl-chip-ink":e.ink}:{}}}var o_=1,s_=120,c_=0,l_=20;function u_(e,t,n){let r=/* @__PURE__ */ new Set;for(let i of e)i.direction===t&&(n&&i.line!==n||i.towards&&r.add(i.towards));return V(r)}function d_(e,t,n,r){var i;let a=function(e,t){return e?.states?.[t]?.attributes}(e,t.entity),o=!a,s=a?.stop_name||t.entity,c=a?.line_colors??{},l=us(e),u=e=>cu(e,n.lineColorOverrides,c,l,`#5b6470`),d=new Set(t.lines??[]),f=id(a),p=d.size?V(/* @__PURE__ */ new Set([...f,...d])):f,m=du(a),h=/* @__PURE__ */ new Map;for(let e of a?.departures??[])e.line&&e.type&&!h.has(e.line)&&h.set(e.line,e.type);let g=e=>({full:n.t(e===`H`?`dir_h`:`dir_r`),short:n.t(e===`H`?`dir_h_short`:`dir_r_short`)});return k`
    <section class="wl-section">
      <header class="wl-section-header">
        ${n.total>1?k`<span class="wl-index" aria-hidden="true">${n.index}</span>`:j}
        <span class="wl-section-title">${s}</span>
      </header>
      <div class="wl-stop-body">
        ${o?function(e,t,n){return k`
    <ha-alert alert-type="error">
      ${t.t(`entity_missing`).replace(`{entity}`,e.entity)}
      ${n.remove?k`<button
            type="button"
            slot="action"
            class="wl-add"
            @click=${()=>n.remove?.(e.entity)}
          >
            ${t.et(`remove_stop`)}
          </button>`:j}
    </ha-alert>
  `}(t,n,r):j}
        ${e1(t,n,r,{lines:p,picked:d,colorOf:u,typeByLine:h})}
        ${!o&&p.length?(i={lines:p,picked:d},rd(i.lines,i.picked).length>=2?n1(t,n,r,{attrs:a,triplets:m,picked:d,lines:p,colorOf:u,dirStrings:g}):t1(t,n,r,{attrs:a,triplets:m,picked:d,lines:p,dirStrings:g})):j}
        ${o?j:r1(t,n,r,{attrs:a,picked:d,colorOf:u,lines:p,dirStrings:g})}
        ${n.departures&&r.setMaxDepartures&&(n.total>1||t.max_departures!==void 0)?i1(t,s,n,n.departures,(e,t)=>r.setMaxDepartures?.(e,t)):j}
      </div>
    </section>
  `}function e1(e,t,n,r){let{lines:i,picked:a,colorOf:o,typeByLine:s}=r,c=a.size?t.et(`lines_selected`).replace(`{n}`,String(a.size)).replace(`{total}`,String(i.length)):t.et(`lines_empty_means_all`);return k`
    <div class="wl-group">
      <div class="wl-group-head">
        <span class="wl-label wl-label--grow">${t.et(`lines_label`)}</span>
        ${i.length?k`<span class="wl-note">${c}</span>`:j}
      </div>
      ${i.length?k`<div class="wl-chips">
            ${i.map(r=>{var i;let c=a.size===0||a.has(r),l=ss(s.get(r));return k`<button
                type="button"
                class="wl-chip"
                style=${B((i=o(r),{"--wl-chip-color":i.fill,...i.text?{"--wl-chip-text":i.text}:{},...i.ink?{"--wl-chip-ink":i.ink}:{}}))}
                aria-pressed=${c?`true`:`false`}
                aria-label=${t.et(c?`line_active_aria`:`line_inactive_aria`).replace(`{line}`,r)}
                @click=${()=>n.toggleLine(e.entity,r)}
              >
                ${l?k`<span class="wl-chip-mode"
                      ><ha-icon icon=${l} aria-hidden="true"></ha-icon
                    ></span>`:j}
                ${r}
              </button>`})}
          </div>`:k`<div class="wl-empty">
            <span class="wl-empty-title">${t.et(`no_lines_title`)}</span>
            <span class="wl-note">${t.et(`no_lines_hint`)}</span>
          </div>`}
    </div>
  `}function t1(e,t,n,r){let{attrs:i,triplets:a,picked:o,lines:s,dirStrings:c}=r,l=rd(s,o),u=l.length===1?l[0]:void 0,d=e.direction??null,f=nd(i,u),p=f.available.has(`H`),m=f.available.has(`R`),h=f.oneWay!==null,g=d===`H`||d===null&&f.oneWay===`H`,_=d===`R`||d===null&&f.oneWay===`R`,v=d===null&&!h,y=t=>{let r={};for(let[t,n]of Object.entries(e.line_directions??{}))l.includes(t)||(r[t]=n);n.setDirections(e.entity,{direction:t,lineDirections:r})},b=e=>f.unknown||f.available.has(e)?td(u_(a,e,u),c(e)):`${c(e).short}: ${t.et(`direction_not_served`)}`,x=f.oneWay!==null&&l.length===1?t.et(`direction_note_one_way`).replace(`{line}`,l[0]??``):``;return k`
    <div class="wl-group">
      <span class="wl-label">${t.et(`direction_label`)}</span>
      <div class="wl-dirs">
        ${Y({label:b(`H`),active:g,disabled:!f.unknown&&!p,title:p||f.unknown?t.t(`dir_h`):t.et(`direction_unavailable`),onClick:()=>y(`H`)})}
        ${Y({label:b(`R`),active:_,disabled:!f.unknown&&!m,title:m||f.unknown?t.t(`dir_r`):t.et(`direction_unavailable`),onClick:()=>y(`R`)})}
        ${Y({label:t.t(`dir_both`),active:v,disabled:h,title:h?t.et(`direction_unavailable`):t.t(`dir_both`),onClick:()=>y(null)})}
      </div>
      ${x?k`<span class="wl-note">${x}</span>`:j}
    </div>
  `}function Y(e){return k`<button
    type="button"
    class=${z({"wl-dir":!0,"wl-dir--compact":!!e.compact})}
    aria-pressed=${e.active?`true`:`false`}
    aria-disabled=${e.disabled?`true`:`false`}
    aria-label=${e.ariaLabel??e.label}
    title=${e.title}
    @click=${t=>{e.disabled?t.preventDefault():e.onClick()}}
  >
    ${e.icon?k`<ha-icon icon=${e.icon} aria-hidden="true"></ha-icon>`:e.label}
  </button>`}function n1(e,t,n,r){let{attrs:i,triplets:a,picked:o,lines:s,colorOf:c,dirStrings:l}=r,u=rd(s,o),d=e.line_directions??{},f=e.direction??null,p=e=>d[e]??f,m=(t,r)=>{let i={};for(let e of u){let n=e===t?r:p(e);n&&(i[e]=n)}for(let[e,t]of Object.entries(d))u.includes(e)||(i[e]=t);n.setDirections(e.entity,{direction:null,lineDirections:i})};return k`
    <div class="wl-group">
      <span class="wl-label">${t.et(`direction_label`)}</span>
      ${u.map(e=>{let n=nd(i,e),r=p(e),o=n.available.has(`H`),s=n.available.has(`R`),u=n.oneWay!==null,d=n.unknown,f=n=>t.et(`per_line_direction_aria`).replace(`{line}`,e).replace(`{direction}`,n===null?t.t(`dir_both`):td(u_(a,n,e),l(n)));return k`
          <div class="wl-override-row">
            <span class="wl-badge" style=${B(a_(c(e)))}
              >${e}</span
            >
            <div class="wl-dirs">
              ${Y({label:l(`H`).short,active:r===`H`||r===null&&n.oneWay===`H`,disabled:!d&&!o,compact:!0,title:u_(a,`H`,e).join(` / `)||t.t(`dir_h`),ariaLabel:f(`H`),onClick:()=>m(e,`H`)})}
              ${Y({label:l(`R`).short,active:r===`R`||r===null&&n.oneWay===`R`,disabled:!d&&!s,compact:!0,title:u_(a,`R`,e).join(` / `)||t.t(`dir_r`),ariaLabel:f(`R`),onClick:()=>m(e,`R`)})}
              ${Y({label:``,icon:`mdi:swap-horizontal`,active:r===null&&!u,disabled:u,compact:!0,title:t.t(`dir_both`),ariaLabel:f(null),onClick:()=>m(e,null)})}
            </div>
          </div>
        `})}
    </div>
  `}function r1(e,t,n,r){let{attrs:i,picked:a,colorOf:o,lines:s,dirStrings:c}=r,l=od(i,{lines:s,picked:a,lineDirections:e.line_directions??{},stopDirection:e.direction??null});return l.length?k`
    <div class="wl-group wl-divide">
      <div class="wl-group-head">
        <span class="wl-label wl-label--grow">${t.et(`section_walk_time`)}</span>
        <span class="wl-note">${t.et(`walk_time_unit`)}</span>
      </div>
      <span class="wl-note">${t.et(`walk_time_hint`)}</span>
      <div class="wl-walk-list">
        ${l.map(r=>{let i=lu(r.line,r.direction),a=e.walk_times?.[i],s=r.termini.length?r.termini.join(` / `):r.direction===`H`||r.direction===`R`?c(r.direction).full:``,l=t.et(`walk_time_aria`).replace(`{line}`,r.line).replace(`{towards}`,s),u=t=>{let r=(a??0)+t;n.setWalkTime(e.entity,i,r<o_?null:Math.min(s_,r))};return k`
            <div class="wl-walk-row">
              <span class="wl-badge" style=${B(a_(o(r.line)))}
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
                  min=${o_}
                  max=${s_}
                  step="1"
                  inputmode="numeric"
                  placeholder=${t.et(`walk_time_placeholder`)}
                  aria-label=${l}
                  .value=${ag(a===void 0?``:String(a))}
                  @keydown=${J}
                  @keyup=${J}
                  @keypress=${J}
                  @change=${t=>n.setWalkTime(e.entity,i,og(t.target.value,`${e.entity}/${i}`))}
                />
                <button
                  type="button"
                  class="wl-step-btn"
                  ?disabled=${(a??0)>=s_}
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
  `:j}function i1(e,t,n,r,i){let a=e.max_departures,o=a??r.cardValue,s=r.disabledNote!==void 0,c=e=>n.et(e).replace(`{stop}`,t).replace(`{n}`,String(r.cardValue)),l=r.disabledNote??c(a===void 0?`stop_departures_inherit`:a===0?`stop_departures_zero`:`stop_departures_own`),u=t=>{let n=t===null?null:Math.max(c_,Math.min(l_,t));i(e.entity,n===r.cardValue?null:n)},d=`wl-cap-note-${n.index}`;return k`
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
            ?disabled=${s||o<=c_}
            aria-label=${c(`stop_departures_less_aria`)}
            @click=${()=>u(o-1)}
          >
            <ha-icon icon="mdi:minus" aria-hidden="true"></ha-icon>
          </button>
          <input
            type="number"
            class="wl-step-value"
            min=${c_}
            max=${l_}
            step="1"
            inputmode="numeric"
            placeholder=${String(r.cardValue)}
            aria-label=${c(`stop_departures_aria`)}
            aria-describedby=${d}
            ?disabled=${s}
            .value=${ag(a===void 0?``:String(a))}
            @keydown=${J}
            @keyup=${J}
            @keypress=${J}
            @change=${e=>{let t=e.target.value.trim(),n=t===``?NaN:Number(t);u(Number.isFinite(n)?Math.round(n):null)}}
          />
          <button
            type="button"
            class="wl-step-btn"
            ?disabled=${s||o>=l_}
            aria-label=${c(`stop_departures_more_aria`)}
            @click=${()=>u(o+1)}
          >
            <ha-icon icon="mdi:plus" aria-hidden="true"></ha-icon>
          </button>
        </span>
      </div>
      <span class="wl-note" id=${d}>${l}</span>
    </div>
  `}function X(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}var Z=class extends F{constructor(...e){super(...e),this._tab=`stops`,this._headerSide=`header_left`,this._stopsTabLabel=`tab_stops`,this._computeLabel=e=>sg(this.hass,this._i18n,e.name),this._computeHelper=e=>cg(this._i18n,e.name,this._config&&this._helperOverrides(this._config))}setConfig(e){this._config=this._normalise(e)}shouldUpdate(e){if(!this._config)return!1;if(e.has(`_config`)||e.has(`_tab`)||e.has(`_headerSide`))return!0;let t=e.get(`hass`);if(!t||!this.hass||t.language!==this.hass.language)return!0;let n=this._watchedEntities(this._config);return n.length===0||n.some(e=>t.states[e]!==this.hass.states[e])}get _i18n(){return ig(this._namespace,this.hass?.language)}_commit(e){this._config=e,ti(this,`config-changed`,{config:e})}_patch(e){this._config&&this._commit(this._normalise({...this._config,...e}))}get _form(){return{hass:this.hass,computeLabel:this._computeLabel,computeHelper:this._computeHelper,onChange:e=>this._patch(e)}}render(){let e=this._config;if(!e)return j;let{et:t}=this._i18n;return k`
      <div class="wl-editor">
        ${eg([{key:`stops`,label:t(this._stopsTabLabel)},{key:`display`,label:t(`tab_display`)},{key:`tweaks`,label:t(`tab_tweaks`)}],this._tab,e=>{this._tab=e})}
        ${tg(this._tab,this._renderTab(this._tab,e))}
      </div>
    `}_renderTab(e,t){switch(e){case`stops`:return this._renderStops(t);case`display`:return this._renderDisplay(t);case`tweaks`:return this._renderTweaks(t)}}_renderStationBand(e,t){let{et:n}=this._i18n;return k`
      ${i_({...this._form,showHeader:e.show_header,left:e.header_left,right:e.header_right,selected:this._headerSide,et:n,currentSide:e=>this._config?.[e],selectSide:e=>{this._headerSide=e}})}
      ${rg({...this._form,title:n(`section_station`),data:{show_station_name:e.show_station_name,station_bg:e.station_bg},schema:[{name:`show_station_name`,selector:{boolean:{}}},{name:`station_bg`,selector:{select:{mode:`dropdown`,options:t}}}]})}
    `}static{this.styles=[uh,lh]}};X([I({attribute:!1})],Z.prototype,`hass`,void 0),X([L()],Z.prototype,`_config`,void 0),X([L()],Z.prototype,`_tab`,void 0),X([L()],Z.prototype,`_headerSide`,void 0);var a1=class extends Z{constructor(...e){super(...e),this._namespace=`retro`,this._stopsTabLabel=`tab_stop`,this._onEntityChanged=e=>{if(e.stopPropagation(),!this._config)return;let t=e.detail.value.entity,n=typeof t==`string`?t:void 0;if(n===this._config.entity)return;let r={...this._config,entity:n};delete r.line,delete r.lines,delete r.line_directions,this._commit(r)}}_normalise(e){return ou(e)}_watchedEntities(e){return e.entity?[e.entity]:[]}_helperOverrides(e){let{et:t}=this._i18n;return{...e.message_ticker?{}:{message_text:t(`message_text_requires`)},...e.show_platform?{}:{platform_side:t(`platform_side_requires`)}}}_stopView(e){return{entity:e.entity??``,lines:e.lines,direction:e.direction===`both`?void 0:e.direction,line_directions:e.line_directions,walk_times:e.walk_times}}get _stopCallbacks(){return{toggleLine:(e,t)=>{if(!this._config)return;let n={...this._config},r=new Set(n.lines??[]);r.has(t)?r.delete(t):r.add(t),r.size?(n.lines=[...r],n.line=n.lines[0]):(delete n.lines,delete n.line),this._commit(n)},setDirections:(e,t)=>{if(!this._config)return;let n={...this._config,direction:t.direction??`both`};Object.keys(t.lineDirections).length?n.line_directions=t.lineDirections:delete n.line_directions,this._commit(n)},setWalkTime:(e,t,n)=>{if(!this._config)return;let r={...this._config.walk_times};n===null?delete r[t]:r[t]=n;let i={...this._config};Object.keys(r).length?i.walk_times=r:delete i.walk_times,this._commit(i)}}}_renderStops(e){let{t,et:n}=this._i18n;return k`
      <ha-form
        .hass=${this.hass}
        .data=${{entity:e.entity}}
        .schema=${[{name:`entity`,required:!0,selector:{entity:{include_entities:ef(this.hass,e.entity?[e.entity]:[])}}}]}
        .computeLabel=${this._computeLabel}
        .computeHelper=${this._computeHelper}
        @value-changed=${this._onEntityChanged}
      ></ha-form>
      ${e.entity?d_(this.hass,this._stopView(e),{index:1,total:1,lineColorOverrides:{},t,et:n},this._stopCallbacks):j}
    `}_renderDisplay(e){let{et:t}=this._i18n;return k`
      ${this._renderStationBand(e,[{value:`default`,label:t(`station_bg_default`)},{value:`white`,label:t(`station_bg_white`)},{value:`black`,label:t(`station_bg_black`)}])}
      ${rg({...this._form,title:t(`section_departure_row`),hint:t(`section_led_panel`),data:{show_platform:e.show_platform,platform_side:e.platform_side,accessibility_only:e.accessibility_only},schema:[{name:`show_platform`,selector:{boolean:{}}},{name:`platform_side`,disabled:!e.show_platform,selector:{select:{mode:`dropdown`,options:[{value:`auto`,label:t(`platform_side_auto`)},{value:`left`,label:t(`platform_side_left`)},{value:`right`,label:t(`platform_side_right`)}]}}},{name:`accessibility_only`,selector:{boolean:{}}}]})}
      ${rg({...this._form,title:t(`section_extras`),hint:t(`section_extras_hint`),data:{message_ticker:e.message_ticker,message_text:e.message_text??``,wheelchair_race:e.wheelchair_race},schema:[{name:`message_ticker`,selector:{boolean:{}}},{name:`message_text`,disabled:!e.message_ticker,selector:{text:{}}},{name:`wheelchair_race`,selector:{boolean:{}}}]})}
    `}_renderTweaks(e){let{et:t}=this._i18n;return k`
      ${rg({...this._form,title:t(`section_led_panel`),data:{size:e.size,style:e.style,show_unit:e.show_unit,show_line_pill:e.show_line_pill,line_stripe:e.line_stripe,housing:e.housing,bloom:e.bloom,flicker:e.flicker},schema:[{name:`size`,selector:{select:{mode:`dropdown`,options:[{value:`small`,label:t(`size_small`)},{value:`medium`,label:t(`size_medium`)},{value:`regular`,label:t(`size_regular`)}]}}},{name:`style`,selector:{select:{mode:`dropdown`,options:[{value:`classic`,label:t(`style_classic`)},{value:`warm`,label:t(`style_warm`)},{value:`pixel`,label:t(`style_pixel`)}]}}},{name:`show_unit`,selector:{boolean:{}}},{name:`show_line_pill`,selector:{boolean:{}}},{name:`line_stripe`,selector:{boolean:{}}},{name:`housing`,selector:{boolean:{}}},{name:`bloom`,selector:{boolean:{}}},{name:`flicker`,selector:{boolean:{}}}]})}
    `}static{this.styles=[uh,lh,dh]}};a1=X([cn(`wiener-linien-austria-retro-card-editor`)],a1);var o1=4e3,s1=4e3,c1=1500,l1=6e4,u1=800,d1=u1*3,Q=3e5,e0=1500,t0=2e4;{let e=window;e.customCards=e.customCards??[],e.customCards.some(e=>e.type===`wiener-linien-austria-retro-card`)||e.customCards.push({type:`wiener-linien-austria-retro-card`,name:`Wiener Linien Austria — Retro`,description:function(e){let t;try{let e=window.localStorage?.getItem(`selectedLanguage`);t=e?JSON.parse(e):void 0}catch{t=void 0}let n=document.documentElement.lang||t||navigator.language||void 0;return H(`common.picker.${e}`,{hassLanguage:n})}(`picker_retro`),preview:!0,getEntitySuggestion:(e,t)=>function(e,t){let n=e?.entities?.[t];return t.startsWith(`sensor.`)&&n?.platform===`wiener_linien_austria`&&n.translation_key===`stop`}(e,t)?{config:{type:`custom:wiener-linien-austria-retro-card`,entity:t}}:null})}var n0={small:7,medium:9,regular:11},$=class extends F{constructor(...e){super(...e),this.preview=!1,this._raceState=`idle`,this._countdownDigit=null,this._raceWinner=null,this._tickerActive=!1,this._tickerTimer=null,this._viaPhase=`towards`,this._viaTimer=null,this._anyViaInRows=!1,this._cachedEid=null,this._raceTimers=/* @__PURE__ */ new Set,this._raceTracks=null,this._raceCardWidthPx=0,this._raceAnimations=[],this._countdownStartAt=null,this._racingStartedAt=null,this._freezeAtElapsedMs=null,this._raceEndAt=null,this._freezeEndAt=null,this._victoryEndAt=null,this._handleCardClick=()=>{this._tickerActive?(this._tickerActive=!1,this._scheduleTicker(Q)):this._config?.wheelchair_race&&this._raceState===`idle`&&(typeof window<`u`&&window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches||(this._clearRaceTimers(),this._startRace()))},this._handleCardKeydown=e=>{(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),this._handleCardClick())},this._onTickerDone=()=>{this._tickerActive=!1,this._scheduleTicker(Q)}}setConfig(e){if(!e||typeof e!=`object`)throw Error(`wiener-linien-austria-retro-card: config must be an object`);if(e.entity!==void 0&&typeof e.entity!=`string`)throw Error(`wiener-linien-austria-retro-card: 'entity' must be a string`);if(typeof e.entity==`string`&&e.entity&&!e.entity.startsWith(`sensor.`))throw Error(`wiener-linien-austria-retro-card: 'entity' must be in the sensor domain (got "${e.entity}")`);this._config=ou(e),this._clearRaceTimers(),this._cancelRaceAnimations(),this._clearTickerTimer(),this._clearViaTimer(),this._raceState=`idle`,this._countdownDigit=null,this._countdownStartAt=null,this._racingStartedAt=null,this._freezeAtElapsedMs=null,this._raceEndAt=null,this._freezeEndAt=null,this._victoryEndAt=null,this._raceWinner=null,this._tickerActive=!1,this._cachedEid=null}getCardSize(){return this._config?.show_station_name?3:2}get _fixedHeight(){return ni(this.layout,this._config,this.getGridOptions().rows)}getGridOptions(){return{columns:12,rows:`auto`,min_columns:n0[this._config?.size??`regular`],min_rows:2}}static getConfigElement(){return document.createElement(`wiener-linien-austria-retro-card-editor`)}static getStubConfig(e,t=[]){let n=dd(e,t)??``;return{entity:n,direction:uu(e?.states?.[n]?.attributes?.departures),size:`small`}}connectedCallback(){super.connectedCallback(),of(),typeof document<`u`&&document.fonts?.ready&&document.fonts.ready.then(()=>{document.fonts.check(`700 16px "WL Mono"`)||console.warn(`[wiener-linien-austria-retro-card] "WL Mono" 700 not loaded — falling back to Courier New (less authentic). Check /wiener-linien-austria/fonts/ is served by the integration.`)}).catch(e=>{console.warn(`[wiener-linien-austria-retro-card] document.fonts.ready rejected`,e)}),this._raceState===`idle`?this._config?.wheelchair_race&&this._raceTimers.size===0&&this._scheduleRace(this._nextRaceDelay()):this._config?.wheelchair_race?(this._armStateTransitions(),this._syncRaceAnimations()):(this._raceState=`idle`,this._clearRaceTimers(),this._cancelRaceAnimations()),this._config?.message_ticker&&this._config?.message_text&&this._scheduleTicker(Q),this._viaTimer===null&&this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this._clearRaceTimers(),this._cancelRaceAnimations(),this._clearTickerTimer(),this._clearViaTimer()}shouldUpdate(e){return this._config?ri(e,this.hass,()=>{let e=this._config?.entity||this._resolveEntity();return e?[e]:[]}):!1}updated(e){super.updated(e),this._anyViaInRows&&this.isConnected?this._armViaTimer():this._viaTimer!==null&&this._clearViaTimer(),e.has(`_raceState`)&&this._syncRaceAnimations(),e.has(`_tickerActive`)&&this._tickerActive&&this._stepTicker()}willUpdate(e){if(!e.has(`_config`))return;let t=e.get(`_config`),n=t?.wheelchair_race===!0,r=this._config?.wheelchair_race===!0;r&&!n?(this._clearRaceTimers(),this._startRace()):!r&&n?(this._clearRaceTimers(),this._cancelRaceAnimations(),this._raceState=`idle`,this._countdownStartAt=null,this._countdownDigit=null,this._racingStartedAt=null,this._freezeAtElapsedMs=null,this._raceEndAt=null,this._freezeEndAt=null,this._victoryEndAt=null,this._raceWinner=null):r&&this._raceTimers.size===0&&this._scheduleRace(this._nextRaceDelay());let i=t?.message_ticker===!0&&!!t?.message_text,a=this._config?.message_ticker===!0&&!!this._config?.message_text,o=t?.message_text!==this._config?.message_text;a&&(!i||o)?(this._tickerActive=!1,this._scheduleTicker(e0)):!a&&i?(this._clearTickerTimer(),this._tickerActive=!1):a&&this._tickerTimer===null&&this._scheduleTicker(Q)}_t(e,t){return H(`retro.${e}`,{hassLanguage:this.hass?.language},t)}_resolveEntity(){let e=this._config?.entity;return e?this.hass?.states?.[e]?e:null:(this._cachedEid&&this.hass?.states?.[this._cachedEid]||(this._cachedEid=ud(this.hass)[0]??null),this._cachedEid)}_clearRaceTimers(){for(let e of this._raceTimers)clearTimeout(e);this._raceTimers.clear()}_scheduleRaceTimer(e,t){let n=setTimeout(()=>{this._raceTimers.delete(n),e()},t);this._raceTimers.add(n)}_scheduleRace(e){this._scheduleRaceTimer(()=>this._startRace(),e)}_clearTickerTimer(){this._tickerTimer!==null&&(clearTimeout(this._tickerTimer),this._tickerTimer=null)}_scheduleTicker(e){this._clearTickerTimer(),this._tickerTimer=setTimeout(()=>{this._tickerTimer=null,this._runTicker()},e)}_runTicker(){this._config?.message_ticker&&this._config?.message_text&&(this._raceState===`idle`?typeof window<`u`&&window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches?this._scheduleTicker(Q):this._tickerActive=!0:this._scheduleTicker(t0))}_stepTicker(){let e=this.renderRoot.querySelector(`.retro-ticker`),t=e?.querySelector(`.retro-ticker-text`);if(!e||!t)return;let n=Number.parseFloat(getComputedStyle(e).getPropertyValue(`--led-dot-pitch`)),r=ld(e.clientWidth+t.offsetWidth,n);r!==null&&e.style.setProperty(`--ticker-steps`,`steps(${r}, end)`)}_tickerDurationSeconds(e){return Math.min(40,Math.max(8,5+e.length*.18))}_armViaTimer(){this._viaTimer===null&&(this._viaTimer=setInterval(()=>{this._viaPhase=this._viaPhase===`towards`?`via`:`towards`},s1))}_clearViaTimer(){this._viaTimer!==null&&(clearInterval(this._viaTimer),this._viaTimer=null),this._viaPhase=`towards`}_startRace(){if(!this._config?.wheelchair_race)return;if(typeof window<`u`&&window.matchMedia?.(`(prefers-reduced-motion: reduce)`).matches||this._currentBarrierFreeCount()<2||this._tickerActive){this._scheduleRace(this._nextRaceDelay());return}let{winnerCrossT:e}=this._randomizeRaceParams(),t=Date.now();this._raceState=`countdown`,this._countdownStartAt=t,this._countdownDigit=3,this._raceEndAt=t+d1+e+150,this._freezeEndAt=this._raceEndAt+c1,this._victoryEndAt=this._freezeEndAt+o1,this._scheduleCountdownTick()}_scheduleCountdownTick(){if(this._raceState!==`countdown`||this._countdownStartAt===null)return;let e=Date.now(),t=e-this._countdownStartAt;if(t>=d1){this._beginRacing();return}let n=Math.max(1,Math.min(3,3-Math.floor(t/u1)));this._countdownDigit!==n&&(this._countdownDigit=n);let r=this._countdownStartAt+(Math.floor(t/u1)+1)*u1,i=Math.max(50,r-e);this._scheduleRaceTimer(()=>this._scheduleCountdownTick(),i)}_beginRacing(){this._raceState=`racing`,this._countdownDigit=null,this._countdownStartAt=null,this._racingStartedAt=Date.now(),this._armStateTransitions()}_measureRaceStartPositions(){let e=this.shadowRoot?.querySelector(`.retro`);if(!e)return null;let t=e.getBoundingClientRect();if(t.width<=0)return null;let n=this.shadowRoot?.querySelectorAll(`.retro-row .retro-wheelchair`);if(!n||n.length<2)return null;let r=n[0],i=n[1];if(!r||!i)return null;let a=r.getBoundingClientRect(),o=i.getBoundingClientRect(),s=a.left-t.left,c=o.left-t.left,l=100-(this._config?.size===`small`?10:14)/t.width*100-a.width/t.width*100;return{a:s/t.width*100,b:c/t.width*100,finishCqw:l,cardWidthPx:t.width}}_randomizeRaceParams(){let e=this._measureRaceStartPositions(),t=ch({a:e?.a??0,b:e?.b??0,finishCqw:e?.finishCqw??96});return this._raceWinner=t.winner,this._raceTracks=t.tracks,this._raceCardWidthPx=e?.cardWidthPx??this.getBoundingClientRect().width,{winnerCrossT:t.winnerCrossT}}_syncRaceAnimations(){switch(this._raceState){case`racing`:this._playRaceAnimations();return;case`freeze`:this._raceAnimations.length===0&&this._playRaceAnimations();for(let e of this._raceAnimations)e.pause();return;default:this._cancelRaceAnimations()}}_cancelRaceAnimations(){for(let e of this._raceAnimations)e.cancel();this._raceAnimations=[]}_playRaceAnimations(){this._cancelRaceAnimations();let e=this._raceTracks;if(!e||this._raceCardWidthPx<=0)return;let t=this.shadowRoot?.querySelectorAll(`.retro-row .retro-wheelchair`);if(!t||t.length<2)return;let n=this._raceState===`freeze`&&this._freezeAtElapsedMs!==null?this._freezeAtElapsedMs:this._racingStartedAt===null?0:Date.now()-this._racingStartedAt,r=[[`A`,t[0]],[`B`,t[1]]];for(let[t,i]of r){if(!i||typeof i.animate!=`function`)continue;let r=e[t],a=r.samples.map(e=>({offset:e.offset,transform:`translate(${(e.xCqw-r.startCqw)*this._raceCardWidthPx/100}px, 0.12em)`})),o=i.animate(a,{duration:r.durationMs,easing:`linear`,fill:`forwards`});o.currentTime=Math.min(Math.max(0,n),r.durationMs),this._raceAnimations.push(o)}}_armStateTransitions(){this._clearRaceTimers();let e=Date.now();switch(this._raceState){case`idle`:return;case`countdown`:this._countdownStartAt!==null&&this._scheduleCountdownTick();return;case`racing`:this._raceEndAt!==null&&this._scheduleRaceTimer(()=>{this._freezeAtElapsedMs=this._racingStartedAt===null?null:Date.now()-this._racingStartedAt,this._raceState=`freeze`,this._raceEndAt=null,this._armStateTransitions()},Math.max(0,this._raceEndAt-e));return;case`freeze`:this._freezeEndAt!==null&&this._scheduleRaceTimer(()=>{this._raceState=`victory`,this._freezeEndAt=null,this._armStateTransitions()},Math.max(0,this._freezeEndAt-e));return;case`victory`:this._victoryEndAt!==null&&this._scheduleRaceTimer(()=>{this._raceState=`idle`,this._victoryEndAt=null,this._racingStartedAt=null,this._freezeAtElapsedMs=null,this._raceTracks=null,this._config?.wheelchair_race&&this._scheduleRace(this._nextRaceDelay())},Math.max(0,this._victoryEndAt-e));return;default:{let e=this._raceState;throw Error(`unhandled race state: ${String(e)}`)}}}_nextRaceDelay(){return l1+Math.random()*12e4}_currentBarrierFreeCount(){if(!this._config)return 0;let e=this._resolveEntity();if(!e||!this.hass)return 0;let t=this.hass.states[e]?.attributes??{};return ad(Array.isArray(t.departures)?t.departures:[],{direction:iu(this._config.direction),lines:this._config.lines,line_directions:this._config.line_directions,walk_times:this._config.walk_times,accessibility_only:this._config.accessibility_only}).slice(0,2).filter(e=>e.barrier_free).length}_versionBanner(){return ts(this.hass,{domain:lr,version:cr,name:`Wiener Linien Austria`,preview:this.preview})}render(){if(!this._config)return j;let e=this._config,t=this._resolveEntity(),n=t?this.hass?.states?.[t]?.attributes??{}:{},{rows:r,matching:i,departures:a,platform:o,gleisLeft:s,platformLabelKey:c,stopName:l}=sd(e,n),u=this._t(c),d=e.show_station_name&&l?this._renderStationName(l,i,a,e.station_bg,n.line_colors??{},e.lines?.length===1?e.lines[0]:void 0):j,f=e.show_header?np({left:e.header_left,right:e.header_right,serverTime:n.server_time,t:e=>this._t(e),lang:this.hass?.language}):j,p=e.wheelchair_race&&this._raceState===`countdown`,m=e.wheelchair_race&&this._raceState===`racing`,h=e.wheelchair_race&&this._raceState===`freeze`,g=e.wheelchair_race&&this._raceState===`victory`,_=e.wheelchair_race&&this._raceState===`idle`||this._tickerActive,v=this._raceWinner===`A`?1:this._raceWinner===`B`?2:null;this._anyViaInRows=r.some(e=>!!e.via);let y={retro:!0,"retro--gleis-left":!!o&&s,"retro--gleis-right":!!o&&!s,"retro--no-gleis":!o,[`retro--size-${e.size}`]:e.size!==`regular`,[`retro--style-${e.style}`]:e.style!==`classic`,"retro--flicker":e.flicker,"retro--bloom":e.bloom,"retro--race-countdown":p,"retro--race-active":m,"retro--race-freeze":h,"retro--race-victory":g,"retro--clickable":_,"retro--line-pill":e.show_line_pill,"retro--line-stripe":e.line_stripe,"retro--housing":e.housing},b=_?{role:`button`,tabindex:`0`,"aria-label":this._tickerActive?this._t(`aria_dismiss_message`):this._t(`aria_start_race`)}:{};return k`
      <ha-card
        class=${this._fixedHeight?`fixed-height`:``}
        style="padding:0;overflow:hidden;"
      >
        ${this._versionBanner()}
        <div
          class=${z(y)}
          role=${b.role??j}
          tabindex=${b.tabindex??j}
          aria-label=${b[`aria-label`]??j}
          @click=${this._handleCardClick}
          @keydown=${_?this._handleCardKeydown:j}>
          ${f}
          ${d}
          <div class="retro-led">
            ${this._renderMain(t,r,a,o,u,n.server_time,n.line_colors??{},typeof n.stale_departures==`number`?n.stale_departures:0)}
            ${this._tickerActive&&e.message_text?k`<div class="retro-ticker" role="status" aria-live="polite">
                  <div
                    class="retro-ticker-text"
                    style=${`animation-duration:${this._tickerDurationSeconds(e.message_text)}s`}
                    @animationend=${this._onTickerDone}
                  >
                    ${e.message_text}
                  </div>
                </div>`:j}
            ${p&&this._countdownDigit!==null?k`<div class="retro-countdown" role="status" aria-live="polite">
                  ${ar(this._countdownDigit,k`<span class="retro-countdown-digit" aria-hidden="true">${this._countdownDigit}</span>`)}
                  <span class="retro-victory-sr">
                    ${this._t(`race_starting_in`,{n:this._countdownDigit})}
                  </span>
                </div>`:j}
            ${p||m||h?k`<div class="retro-finish-line" aria-hidden="true"></div>`:j}
            ${g?k`<div class="retro-victory" role="status" aria-live="polite">
                  <div class="retro-victory-flag" aria-hidden="true"></div>
                  ${v===null?j:k`<div class="retro-victory-winner" aria-hidden="true">
                        <ha-icon class="retro-winner-trophy" icon="mdi:trophy"></ha-icon>
                        <span class="retro-winner-num">${v}</span>
                      </div>`}
                  <span class="retro-victory-sr">
                    ${v===null?this._t(`race_finished`):this._t(`race_winner_announce`,{n:v})}
                  </span>
                </div>`:j}
          </div>
        </div>
      </ha-card>
    `}_renderMain(e,t,n,r,i,a,o,s){if(!e){let e=this._config?.entity;return e?k`<div class="retro-missing">
          <ha-alert alert-type="warning">${this._t(`entity_missing`,{entity:e})}</ha-alert>
        </div>`:k`<div class="retro-empty" role="status" aria-live="polite">${this._t(`no_entity`)}</div>`}if(t.length===0){let t=tf(this.hass,[e])?`unavailable`:cd(this._config,n,a,s);return k`<div class="retro-empty" role="status" aria-live="polite">${this._t(t)}</div>`}return k`
      <ul class="retro-rows" role="list" aria-label=${this._t(`departures_list`)}>
        ${t.map((e,t)=>this._renderRow(e,t,o))}
      </ul>
      ${r?this._renderGleis(r,i):j}
    `}_renderRow(e,t,n){let r=Number.isFinite(e.countdown)?e.countdown:null,i=r!==null&&r<=0,a=e.line||`?`,o=e.towards||``,s=typeof e.via==`string`&&e.via.trim()?e.via.trim():null,c=this._rowLabel(e,a,o,s),l=su(a,{},n),u=l.background!==`var(--primary-color)`,d=u?l.background:`var(--led-amber)`,f=l.color??(u?`#fff`:`var(--led-bg)`),p=B({"--row-i":String(t),"--retro-line-color":d,"--retro-line-fg":f}),m=!!s;return k`
      <li class="retro-row" style=${p} aria-label=${c}>
        <div class="retro-line" aria-hidden="true">
          <span class="retro-line__label">${a}</span>
        </div>
        <div class="retro-dest" aria-hidden="true">
          <span class="retro-dest-stack">
            <span class="retro-dest-text retro-dest-text--layout">${ei(o)}</span>
            ${m?k`
                  <span
                    class=${z({"retro-dest-text":!0,"retro-dest-text--absolute":!0,"retro-dest-text--visible":this._viaPhase===`towards`})}
                  >${ei(o)}</span>
                  <span
                    class=${z({"retro-dest-text":!0,"retro-dest-text--absolute":!0,"retro-dest-text--via":!0,"retro-dest-text--visible":this._viaPhase===`via`})}
                  >${this._t(`via_prefix`)} ${ei(s)}</span>
                `:j}
          </span>
          ${e.timetable?k`<ha-icon
                class="retro-timetable"
                icon="mdi:calendar-clock"
                title=${this._t(`timetable_title`)}
              ></ha-icon>`:j}
          ${e.barrier_free?k`<ha-icon
                class="retro-wheelchair"
                icon="mdi:wheelchair-accessibility"
                title=${this._t(`barrier_free_title`)}
              ></ha-icon>`:j}
        </div>
        <div class="retro-cd" aria-hidden="true">
          ${r===null?`--`:i?k`<span class="retro-stars"><span>*</span><span>*</span></span>`:this._config?.show_unit?k`<span class="retro-cd-num">${r}</span><span class="retro-cd-unit">${this._t(`unit_min`)}</span>`:String(r)}
        </div>
      </li>
    `}_rowLabel(e,t,n,r){let i=Number.isFinite(e.countdown)?e.countdown:null,a=i===null?this._t(`no_data`):i<=0?this._t(`at_platform`):this._t(`countdown_minutes`,{n:String(i)});return[t,n,r?`${this._t(`via_prefix`)} ${r}`:``,a,e.timetable?this._t(`timetable_title`):``,e.barrier_free?this._t(`barrier_free_title`):``].filter(Boolean).join(` — `)}_renderGleis(e,t){return k`
      <div class="retro-gleis">
        <div class="retro-gleis-label">${t}</div>
        <div class="retro-gleis-number">${e}</div>
      </div>
    `}_renderStationName(e,t,n,r,i,a){let o,s;if(r===`white`)o=`#fff`,s=`#000`;else if(r===`black`)o=`#000`,s=`#fff`;else{let e=t.length?t:n,r=a||e[0]?.line;if(r){let e=su(r,{},i);o=e.background,s=e.color??`#fff`,o===`var(--primary-color)`&&(o=`#fff`,s=`#000`)}else o=`#fff`,s=`#000`}return k`
      <div class="retro-station" style=${B({background:o,color:s})}>
        <div class="retro-station-name">${ei(e)}</div>
      </div>
    `}static{this.styles=o`:host {
display: block;
isolation: isolate;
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
ha-card.fixed-height > div {
box-sizing: border-box;
flex: 1 1 auto;
min-block-size: 0;
overflow-y: auto;
}
.retro {
--led-amber: #FFC700;
--led-bg: #000;
--led-substrate: #1a0d2a;
--led-glow-rgb: 255 199 0;
--led-dot-size: 0.5px;
--led-dot-edge: 1px;
--led-dot-pitch: 4px;
--led-glow: 0 0 6px rgb(var(--led-glow-rgb) / 0.7);
--led-glow-filter: drop-shadow(0 0 6px rgb(var(--led-glow-rgb) / 0.7));
--retro-pad-y: 14px;
--retro-pad-r: 22px;
--retro-pad-l: 22px;
container-type: inline-size;
position: relative;
display: flex;
flex-direction: column;
font-family: "WL Mono", "Courier New", Courier, monospace;
font-weight: 700;
letter-spacing: 0.08em;
overflow: hidden;
min-height: 110px;
}
.retro-led {
flex: 1;
position: relative;
display: flex;
align-items: stretch;
background: var(--led-bg);
background-image: radial-gradient(
circle,
var(--led-substrate) var(--led-dot-size),
transparent var(--led-dot-edge)
);
background-size: var(--led-dot-pitch) var(--led-dot-pitch);
padding: var(--retro-pad-y) var(--retro-pad-r) var(--retro-pad-y) var(--retro-pad-l);
}
.retro--style-pixel .retro-led::after {
content: '';
position: absolute;
inset: 0;
background-image: radial-gradient(
circle,
transparent var(--led-dot-size),
var(--led-bg) var(--led-dot-edge)
);
background-size: var(--led-dot-pitch) var(--led-dot-pitch);
pointer-events: none;
z-index: 30;
}
.retro--clickable {
cursor: pointer;
}
.retro--style-warm,
.retro--style-pixel {
--led-amber: #FFB000;
--led-bg: #050302;
--led-substrate: #2a1805;
--led-glow-rgb: 255 176 0;
--led-dot-size: 0.9px;
--led-dot-edge: 1.4px;
--led-dot-pitch: 3px;
}
.retro--bloom {
--led-glow:
0 0 1px rgb(var(--led-glow-rgb) / 0.95),
0 0 6px rgb(var(--led-glow-rgb) / 0.6),
0 0 16px rgb(var(--led-glow-rgb) / 0.28);
--led-glow-filter:
drop-shadow(0 0 1px rgb(var(--led-glow-rgb) / 0.9))
drop-shadow(0 0 6px rgb(var(--led-glow-rgb) / 0.55));
}
.retro--bloom.retro--size-medium {
--led-glow:
0 0 1px rgb(var(--led-glow-rgb) / 0.95),
0 0 5px rgb(var(--led-glow-rgb) / 0.6),
0 0 13px rgb(var(--led-glow-rgb) / 0.26);
}
.retro--bloom.retro--size-small {
--led-glow:
0 0 1px rgb(var(--led-glow-rgb) / 0.95),
0 0 4px rgb(var(--led-glow-rgb) / 0.6),
0 0 10px rgb(var(--led-glow-rgb) / 0.24);
}
.retro--gleis-left .retro-gleis { order: -1; }
.retro--gleis-right { --retro-pad-r: 14px; }
.retro--gleis-left { --retro-pad-l: 14px; }
.retro-rows {
flex: 1;
display: flex;
flex-direction: column;
justify-content: center;
gap: 8px;
color: var(--led-amber);
text-shadow: var(--led-glow);
font-size: 1.9em;
line-height: 1;
list-style: none;
margin: 0;
padding: 0;
}
.retro-row {
display: grid;
grid-template-columns: 2.5em 1fr auto;
align-items: baseline;
gap: 12px;
white-space: nowrap;
position: relative;
}
.retro-line {
font-weight: 400;
text-align: left;
transition: opacity 0.15s ease-out;
}
.retro--line-pill .retro-line {
display: inline-flex;
align-items: baseline;
justify-content: center;
box-sizing: border-box;
font-weight: 700;
text-align: center;
min-width: 2em;
padding: 0.08em 0.4em;
border-radius: 0.18em;
background: var(--retro-line-color, transparent);
color: var(--retro-line-fg, var(--led-amber));
text-shadow: none;
box-shadow: 0 0 6px var(--retro-line-color, rgb(var(--led-glow-rgb) / 0.4));
}
.retro--line-pill .retro-line__label {
display: inline-block;
}
.retro-dest {
display: flex;
align-items: center;
gap: 0.35em;
text-transform: uppercase;
min-width: 0;
transition: opacity 0.15s ease-out;
}
.retro-dest-stack {
position: relative;
display: inline-block;
overflow: hidden;
flex: 0 1 auto;
min-width: 0;
max-width: 100%;
}
.retro-dest-text {
overflow: hidden;
text-overflow: ellipsis;
white-space: nowrap;
min-width: 0;
max-width: 100%;
display: block;
}
.retro-dest-text--layout {
visibility: visible;
}
.retro-dest-stack:has(.retro-dest-text--absolute) .retro-dest-text--layout {
visibility: hidden;
}
.retro-dest-text--absolute {
position: absolute;
inset: 0;
opacity: 0;
transition: opacity 0.4s ease-in-out;
will-change: opacity;
}
.retro-dest-text--visible {
opacity: 1;
}
.retro-wheelchair,
.retro-timetable {
flex: 0 0 auto;
display: inline-flex;
align-items: center;
justify-content: center;
--mdc-icon-size: 0.9em;
width: 0.9em;
height: 0.9em;
color: inherit;
filter: var(--led-glow-filter);
transform: translateY(0.12em);
}
.retro-cd {
font-variant-numeric: tabular-nums;
text-align: right;
min-width: 2.5em;
transition: opacity 0.4s ease-out;
display: inline-flex;
align-items: baseline;
justify-content: flex-end;
gap: 0.25em;
}
.retro-cd-num {
display: inline-block;
}
.retro-cd-unit {
display: inline-block;
font-size: 0.5em;
text-transform: uppercase;
letter-spacing: 0.12em;
opacity: 0.85;
transform: translateY(-0.05em);
}
@container (inline-size < 360px) {
.retro-cd-unit { display: none; }
}
.retro-stars {
display: inline-flex;
gap: 0.08em;
justify-content: flex-end;
}
.retro-stars > span {
animation: retroStarBlink 1s infinite;
}
.retro-stars > span:nth-child(2) {
animation-delay: 0.5s;
}
@keyframes retroStarBlink {
0%, 49.99% { opacity: 1; }
50%, 100%  { opacity: 0; }
}
@keyframes retroLineFlicker {
0%, 6.9%   { opacity: 1; }
7.1%       { opacity: 0.38; }
7.5%       { opacity: 1; }
22.9%      { opacity: 1; }
23.1%      { opacity: 0.08; }
23.35%     { opacity: 1; }
23.7%      { opacity: 0.55; }
24%        { opacity: 1; }
51.9%      { opacity: 1; }
52.15%     { opacity: 0.45; }
52.4%      { opacity: 1; }
75.9%      { opacity: 1; }
76.1%      { opacity: 0.15; }
76.35%     { opacity: 1; }
77%        { opacity: 0.6; }
77.3%      { opacity: 1; }
100%       { opacity: 1; }
}
@media (prefers-reduced-motion: no-preference) {
.retro--flicker .retro-line {
animation: retroLineFlicker 7.3s infinite;
will-change: opacity;
}
.retro--flicker .retro-row:nth-child(2) .retro-line {
animation-duration: 8.1s;
animation-delay: -2.4s;
}
}
@media (prefers-reduced-motion: no-preference) {
.retro--race-countdown .retro-dest,
.retro--race-active .retro-dest,
.retro--race-freeze .retro-dest {
overflow: visible;
}
.retro--race-countdown .retro-cd,
.retro--race-active .retro-cd,
.retro--race-freeze .retro-cd {
opacity: 0;
}
.retro--race-countdown.retro--gleis-right .retro-gleis,
.retro--race-active.retro--gleis-right .retro-gleis,
.retro--race-freeze.retro--gleis-right .retro-gleis {
opacity: 0;
}
.retro--race-active .retro-wheelchair,
.retro--race-freeze .retro-wheelchair {
position: relative;
z-index: 4;
will-change: transform;
}
.retro--race-victory .retro-wheelchair {
opacity: 0;
}
}
.retro--race-victory .retro-line,
.retro--race-victory .retro-dest,
.retro--race-victory .retro-cd,
.retro--race-victory .retro-gleis {
opacity: 0;
}
.retro--race-victory.retro--flicker .retro-line {
animation: none;
}
.retro-ticker {
position: absolute;
inset: 0;
z-index: 16;
overflow: hidden;
display: flex;
align-items: center;
pointer-events: none;
background: var(--led-bg);
background-image: radial-gradient(
circle,
var(--led-substrate) var(--led-dot-size),
transparent var(--led-dot-edge)
);
background-size: var(--led-dot-pitch) var(--led-dot-pitch);
border-radius: inherit;
container-type: inline-size;
}
.retro-ticker-text {
flex: none;
white-space: nowrap;
font-size: 1.9em;
line-height: 1;
color: var(--led-amber);
text-shadow: var(--led-glow);
text-transform: uppercase;
will-change: transform;
animation-name: retroTickerScroll;
animation-timing-function: var(--ticker-steps, linear);
animation-iteration-count: 1;
animation-fill-mode: both;
}
@keyframes retroTickerScroll {
from { transform: translateX(100cqw); }
to   { transform: translateX(-100%); }
}
.retro-finish-line {
position: absolute;
top: 0;
right: 0;
bottom: 0;
width: 14px;
z-index: 3;
pointer-events: none;
background-image: conic-gradient(
transparent 0deg 90deg,
var(--led-amber) 90deg 180deg,
transparent 180deg 270deg,
var(--led-amber) 270deg 360deg
);
background-size: 14px 14px;
filter: drop-shadow(0 0 4px rgb(var(--led-glow-rgb) / 0.7));
animation: retroFinishLineAppear 0.3s ease-out both;
}
@keyframes retroFinishLineAppear {
0%   { opacity: 0; transform: scaleX(0.2); transform-origin: right; }
100% { opacity: 1; transform: scaleX(1); }
}
.retro--size-small .retro-finish-line {
width: 10px;
background-size: 10px 10px;
}
.retro-victory {
position: absolute;
inset: 0;
z-index: 20;
display: flex;
align-items: center;
justify-content: center;
pointer-events: none;
overflow: hidden;
border-radius: inherit;
opacity: 1;
isolation: isolate;
container-type: size;
animation: retroVictoryAppear 0.22s ease-out both;
}
.retro-victory-sr {
position: absolute;
width: 1px;
height: 1px;
padding: 0;
margin: -1px;
overflow: hidden;
clip: rect(0, 0, 0, 0);
white-space: nowrap;
border: 0;
}
.retro-victory-flag {
position: absolute;
inset: 0;
background-image: conic-gradient(
transparent 0deg 90deg,
var(--led-amber) 90deg 180deg,
transparent 180deg 270deg,
var(--led-amber) 270deg 360deg
);
background-size: 50cqh 50cqh;
filter: drop-shadow(0 0 6px rgb(var(--led-glow-rgb) / 0.7));
animation: retroVictoryFlag 0.4s linear infinite;
}
@keyframes retroVictoryAppear {
0%   { opacity: 0; }
100% { opacity: 1; }
}
@keyframes retroVictoryFlag {
0%   { background-position: 0 0; }
100% { background-position: 100cqh 0; }
}
.retro-countdown {
position: absolute;
inset: 0;
z-index: 18;
display: flex;
align-items: center;
justify-content: center;
pointer-events: none;
background: rgba(0, 0, 0, 0.6);
border-radius: inherit;
overflow: hidden;
isolation: isolate;
container-type: size;
animation: retroCountdownAppear 0.18s ease-out both;
}
@keyframes retroCountdownAppear {
0%   { opacity: 0; }
100% { opacity: 1; }
}
.retro-countdown-digit {
display: block;
font-family: ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace;
font-weight: 900;
font-size: 60cqh;
line-height: 1;
color: var(--led-amber);
letter-spacing: -0.04em;
text-shadow:
0 0 10px rgb(var(--led-glow-rgb) / 0.9),
0 0 24px rgb(var(--led-glow-rgb) / 0.7),
0 0 40px rgb(var(--led-glow-rgb) / 0.4);
animation: retroCountdownPunch 0.8s ease-out both;
will-change: transform, opacity;
}
@keyframes retroCountdownPunch {
0%   { opacity: 0; transform: scale(0.4); }
18%  { opacity: 1; transform: scale(1.18); }
30%  {              transform: scale(1); }
72%  { opacity: 1; transform: scale(1); }
100% { opacity: 0; transform: scale(0.85); }
}
.retro-victory-winner {
position: absolute;
top: 50%;
left: 50%;
z-index: 22;
width: 45cqmin;
height: 45cqmin;
min-width: 90px;
min-height: 90px;
max-width: 190px;
max-height: 190px;
border-radius: 50%;
background-color: var(--led-bg);
background-image: radial-gradient(
circle,
var(--led-substrate) var(--led-dot-size),
transparent var(--led-dot-edge)
);
background-size: var(--led-dot-pitch) var(--led-dot-pitch);
display: flex;
align-items: center;
justify-content: center;
color: var(--led-amber);
transform: translate(-50%, -50%) scale(0.2);
opacity: 0;
animation: retroWinnerBadgeAppear 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) 0.18s forwards;
}
@keyframes retroWinnerBadgeAppear {
0%   { opacity: 0; transform: translate(-50%, -50%) scale(0.2); }
100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
}
.retro-winner-trophy {
--mdc-icon-size: 57cqmin;
color: var(--led-amber);
filter: drop-shadow(0 0 4px rgb(var(--led-glow-rgb) / 0.85))
drop-shadow(0 0 10px rgb(var(--led-glow-rgb) / 0.45));
}
.retro-winner-num {
position: absolute;
top: 44%;
left: 0;
right: 0;
transform: translateY(-50%);
text-align: center;
font-family: "Arial Black", "Helvetica Neue", Helvetica, Arial, sans-serif;
font-weight: 900;
font-size: 20cqmin;
line-height: 1;
color: var(--led-substrate);
letter-spacing: -0.04em;
pointer-events: none;
}
.retro--size-small .retro-winner-trophy {
--mdc-icon-size: 51cqmin;
}
.retro--size-small .retro-winner-num {
font-size: 17cqmin;
top: 37%;
}
.retro--style-pixel .retro-victory-winner {
background-image: none;
}
.retro--style-pixel .retro-gleis {
margin-left: 13px;
}
.retro--style-pixel.retro--gleis-left .retro-gleis {
margin-right: 13px;
}
.retro--style-pixel.retro--size-small .retro-gleis {
margin-left: 9px;
}
.retro--style-pixel.retro--size-small.retro--gleis-left .retro-gleis {
margin-right: 9px;
}
.retro-gleis {
flex: 0 0 auto;
display: flex;
flex-direction: column;
align-items: center;
justify-content: center;
padding: 0 14px 0 18px;
margin-left: 12px;
color: var(--led-amber);
text-shadow: var(--led-glow);
transition: opacity 0.4s ease-out;
position: relative;
}
.retro-gleis::before {
content: '';
position: absolute;
top: 8%;
bottom: 8%;
left: 0;
width: 2px;
background-image: radial-gradient(
circle,
rgb(var(--led-glow-rgb) / 0.55) var(--led-dot-size),
transparent var(--led-dot-edge)
);
background-size: var(--led-dot-pitch) var(--led-dot-pitch);
pointer-events: none;
}
.retro--gleis-left .retro-gleis {
padding: 0 18px 0 14px;
margin-left: 0;
margin-right: 12px;
}
.retro--gleis-left .retro-gleis::before {
left: auto;
right: 0;
}
.retro-gleis-label {
font-size: 0.9em;
letter-spacing: 2px;
margin-bottom: 2px;
opacity: 0.9;
}
.retro-gleis-number {
font-size: 3em;
line-height: 1;
font-weight: 400;
}
.retro--size-medium {
--retro-pad-y: 11px;
--retro-pad-r: 18px;
--retro-pad-l: 18px;
min-height: 92px;
}
.retro--size-medium.retro--gleis-right { --retro-pad-r: 10px; }
.retro--size-medium.retro--gleis-left { --retro-pad-l: 10px; }
.retro--size-medium .retro-rows { font-size: 1.55em; gap: 6px; }
.retro--size-medium .retro-gleis { padding: 0 10px 0 14px; min-width: 48px; }
.retro--size-medium.retro--gleis-left .retro-gleis {
padding: 0 14px 0 10px;
}
.retro--size-medium .retro-gleis-number { font-size: 2.3em; }
.retro--size-medium .retro-gleis-label {
font-size: 0.8em;
letter-spacing: 1.5px;
}
.retro--size-small {
--retro-pad-y: 8px;
--retro-pad-r: 14px;
--retro-pad-l: 14px;
min-height: 72px;
}
.retro--size-small.retro--gleis-right { --retro-pad-r: 6px; }
.retro--size-small.retro--gleis-left { --retro-pad-l: 6px; }
.retro--size-small .retro-rows { font-size: 1.25em; gap: 4px; }
.retro--size-small .retro-row {
grid-template-columns: 2em 1fr auto;
gap: 8px;
}
.retro--size-small .retro-gleis {
padding: 0 8px 0 10px;
min-width: 38px;
margin-left: 8px;
}
.retro--size-small.retro--gleis-left .retro-gleis {
padding: 0 10px 0 8px;
margin-left: 0;
margin-right: 8px;
}
.retro--size-small .retro-gleis-number { font-size: 1.75em; }
.retro--size-small .retro-gleis-label {
font-size: 0.68em;
letter-spacing: 1px;
margin-bottom: 0;
}
.retro-missing {
flex: 1;
align-self: stretch;
padding: 8px 0;
}
.retro-empty {
flex: 1;
text-align: center;
align-self: center;
color: var(--led-amber);
text-shadow: var(--led-glow);
font-size: 1.4em;
padding: 20px 0;
letter-spacing: 2px;
}
.retro-station {
display: flex;
align-items: center;
justify-content: center;
text-align: center;
padding: 11px 16px;
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
Helvetica, Arial, sans-serif;
font-weight: 700;
letter-spacing: 0.01em;
line-height: 1.05;
font-size: 1.95em;
}
.retro-station-name {
text-shadow: none;
}
.retro--size-medium .retro-station {
padding: 9px 14px;
font-size: 1.65em;
}
.retro--size-small .retro-station {
padding: 7px 10px;
font-size: 1.35em;
}
.retro-station-header {
display: flex;
align-items: center;
justify-content: space-between;
background: #000;
color: #fff;
padding: var(--ha-space-2, 8px) var(--ha-space-3, 12px);
gap: var(--ha-space-2, 8px);
font-family: "WL Sans Condensed", "WL Sans", -apple-system,
BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica,
Arial, sans-serif;
font-weight: 700;
font-size: 1.1em;
letter-spacing: 0.02em;
}
.retro-station-header__side {
display: flex;
align-items: center;
gap: 5px;
min-width: 0;
flex: 1 1 0;
}
.retro-station-header__side--right {
justify-content: flex-end;
}
.retro-station-header__text {
min-width: 0;
overflow: hidden;
text-overflow: ellipsis;
white-space: nowrap;
font-size: 1.2em;
-webkit-font-smoothing: antialiased;
-moz-osx-font-smoothing: grayscale;
}
.retro-station-header__tile {
display: inline-flex;
align-items: center;
justify-content: center;
background: #fff;
color: #000;
flex-shrink: 0;
width: 1.4em;
height: 1.4em;
padding: 0.12em;
box-sizing: border-box;
}
.retro-station-header__tile--mdi {
padding: 0.06em;
}
.retro-station-header__icon {
width: 100%;
height: 100%;
display: block;
fill: currentColor;
}
.retro-station-header__icon--flip-x {
transform: scaleX(-1);
}
.retro-station-header__mdi {
--mdc-icon-size: 1.28em;
display: inline-flex;
align-items: center;
justify-content: center;
color: inherit;
}
.retro-station-header__mdi--flip-x {
transform: scaleX(-1);
}
.retro-station-header__monogram {
font-family: "WL Sans Condensed", "WL Sans", -apple-system,
BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica,
Arial, sans-serif;
font-weight: 700;
font-size: 0.9em;
line-height: 1;
}
.retro-station-header__chip {
display: inline-flex;
align-items: center;
justify-content: center;
background: #fff;
color: #000;
flex-shrink: 0;
height: 1.4em;
padding: 0 0.4em;
box-sizing: border-box;
font-family: "WL Sans Condensed", "WL Sans", -apple-system,
BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica,
Arial, sans-serif;
font-weight: 700;
line-height: 1;
letter-spacing: 0;
white-space: nowrap;
}
.retro--size-medium .retro-station-header {
font-size: 0.9em;
padding: 6px var(--ha-space-2, 8px);
}
.retro--size-small .retro-station-header {
font-size: 0.8em;
padding: 5px var(--ha-space-2, 8px);
}
@container (inline-size < 320px) {
.retro-station-header__text {
display: none;
}
}
a:focus-visible,
button:focus-visible {
outline: 2px solid var(--led-amber, #ffa000);
outline-offset: 2px;
border-radius: 4px;
}
@keyframes retroRowReveal {
from {
opacity: 0;
transform: translateY(3px);
filter: brightness(0.4);
}
to {
opacity: 1;
transform: none;
filter: brightness(1);
}
}
.retro-row {
animation: retroRowReveal 380ms cubic-bezier(0.2, 0.7, 0.2, 1) both;
animation-delay: calc(min(var(--row-i, 0), 6) * 80ms);
}
.retro-station-header__chip--clock {
gap: 0.25em;
}
.retro-station-header__chip-icon {
--mdc-icon-size: 1em;
display: inline-flex;
align-items: center;
color: inherit;
flex-shrink: 0;
}
.retro--line-stripe .retro-row {
padding-left: 10px;
}
.retro--line-stripe .retro-row::before {
content: '';
position: absolute;
top: 0;
bottom: 0;
left: 0;
width: 4px;
background: var(--retro-line-color, var(--led-amber));
filter: drop-shadow(0 0 4px var(--retro-line-color, rgb(var(--led-glow-rgb) / 0.45)));
pointer-events: none;
border-radius: 1px;
}
.retro--housing {
padding: 6px;
background: #111;
border-radius: 10px;
box-shadow:
inset 0 1px 0 rgba(255, 255, 255, 0.06),
0 2px 8px rgba(0, 0, 0, 0.5);
}
.retro--housing .retro-led {
border-radius: 6px;
}
.retro--housing .retro-led::before {
content: '';
position: absolute;
inset: 0;
background: linear-gradient(180deg, rgba(255, 255, 255, 0.04), transparent 40%);
pointer-events: none;
z-index: 2;
border-radius: inherit;
}
.retro--housing .retro-station-header {
border-top-left-radius: 6px;
border-top-right-radius: 6px;
}
.retro--housing .retro-station:last-child,
.retro--housing .retro-station-header:last-child {
border-bottom-left-radius: 6px;
border-bottom-right-radius: 6px;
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
}`}};X([I({attribute:!1})],$.prototype,`hass`,void 0),X([I({reflect:!0})],$.prototype,`layout`,void 0),X([I({type:Boolean})],$.prototype,`preview`,void 0),X([L()],$.prototype,`_config`,void 0),X([L()],$.prototype,`_raceState`,void 0),X([L()],$.prototype,`_countdownDigit`,void 0),X([L()],$.prototype,`_raceWinner`,void 0),X([L()],$.prototype,`_tickerActive`,void 0),X([L()],$.prototype,`_viaPhase`,void 0),$=X([cn(`wiener-linien-austria-retro-card`)],$);export{$ as WienerLinienAustriaRetroCard};