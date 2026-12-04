import {Component,Suspense} from 'react';
import type {ReactNode} from 'react';
export function FeatureLoading(){return <div className="feature-loading" role="status"><span aria-hidden="true"/>화면을 준비하고 있습니다…</div>;}
class FeatureBoundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<div className="feature-loading feature-load-error" role="alert"><p>화면을 불러오지 못했습니다. 연결을 확인한 후 다시 열어주세요.</p><button onClick={()=>window.location.reload()}>다시 불러오기</button></div>:this.props.children;}
}
export function DeferredFeature({children}:{children:ReactNode}){return <FeatureBoundary><Suspense fallback={<FeatureLoading/>}>{children}</Suspense></FeatureBoundary>;}
