import type {LoaderProps} from '../../interfaces/types.ts'

// sage blocks in the shape of what is loading
export function Loader({kind , count = 4} : LoaderProps){
    const items = Array.from({length:count} , (_ , index)=>index);

    if(kind==='cards'){
        return(
            <div className="card-row">
                {items.map((item)=>(
                    <div key={item} className="card-cell flex flex-col gap-[12px]"><div className="loading-block w-[100%] aspect-video"></div><div className="loading-block w-[90%] py-[10px]"></div><div className="loading-block w-[60%] py-[8px]"></div></div>
                ))}
            </div>
        )
    }
    if(kind==='rows'){
        return(
            <div className="flex flex-col gap-[12px]">
                {items.map((item)=><div key={item} className="loading-block w-[100%] py-[32px]"></div>)}
            </div>
        )
    }
    if(kind==='tiles'){
        return(
            <div className="tile-row">
                {items.map((item)=><div key={item} className="w-[48%] flex"><div className="wait-tile"><span className="wait-line w-[34%] py-[14px]"></span><span className="wait-line w-[70%]"></span></div></div>)}
            </div>
        )
    }
    if(kind==='list'){
        return(
            <div className="work-list">
                {items.map((item)=><div key={item} className="list-row"><span className="wait-box"></span><div className="list-body"><div className="list-text"><span className="wait-line w-[64%]"></span><span className="wait-line w-[42%]"></span></div><div className="list-action"><span className="wait-tile w-[60%] rounded-[10px]"></span></div></div></div>)}
            </div>
        )
    }
    if(kind==='record'){
        return(
            <div className="flex flex-col gap-[36px]">
                <div className="flex flex-col gap-[14px]"><span className="wait-line w-[30%]"></span><span className="wait-line w-[60%] py-[16px]"></span><span className="wait-line w-[44%]"></span></div>
                <span className="wait-tile rounded-[10px]"></span>
                <Loader kind="list" count={4}></Loader>
            </div>
        )
    }
    if(kind==='form'){
        return(
            <div className="flex flex-col gap-[24px]">
                {items.map((item)=><div key={item} className="flex flex-col gap-[10px]"><span className="wait-line w-[20%]"></span><span className="wait-tile rounded-[10px]"></span></div>)}
            </div>
        )
    }
    if(kind==='panel'){
        return <div className="loading-block w-[100%] py-[90px]"></div>
    }
    return(
        <div className="flex max-lg:flex-col gap-[32px]">
            <div className="w-[65%] max-lg:w-[100%] flex flex-col gap-[16px]"><div className="loading-block w-[70%] py-[18px]"></div><div className="loading-block w-[40%] py-[10px]"></div><div className="loading-block w-[100%] py-[140px]"></div></div>
            <div className="w-[35%] max-lg:w-[100%] flex flex-col gap-[16px]"><div className="loading-block w-[100%] py-[100px]"></div><div className="loading-block w-[100%] py-[24px]"></div></div>
        </div>
    )
}
