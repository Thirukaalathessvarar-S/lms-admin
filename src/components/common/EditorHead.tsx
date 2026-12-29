import type {EditorHeadProps} from '../../interfaces/types.ts'

// the box at the top of an editor : what is being edited , its state and the buttons
export function EditorHead({media , title , text , badges , children} : EditorHeadProps){
    return(
        <div className="panel">
            <div className="flex max-md:flex-col justify-between items-center max-md:items-start gap-[16px]">
                <div className="w-[68%] max-md:w-[100%] flex items-center gap-[20px]">
                    {media && <div className="w-[22%] max-sm:hidden">{media}</div>}
                    <div className={media ? 'w-[74%] max-sm:w-[100%] flex flex-col items-start gap-[8px]' : 'w-[100%] flex flex-col items-start gap-[8px]'}>
                        {badges && <div className="flex flex-wrap items-center gap-[8px]">{badges}</div>}
                        <h1>{title}</h1>
                        {text && <p className="small-text">{text}</p>}
                    </div>
                </div>
                <div className="flex flex-wrap items-center gap-[10px]">{children}</div>
            </div>
        </div>
    )
}
