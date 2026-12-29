import {Panel} from '../../components/common/Panel.tsx'
import {SwitchOption} from '../../components/button/SwitchOption.tsx'
import type {LessonSettingsProps} from '../../interfaces/types.ts'

export function LessonSettings({lesson} : LessonSettingsProps){
    return(
        <Panel title="Settings">
            <SwitchOption label="Free preview" help="Anyone can watch it without joining." name="isFreePreview" defaultChecked={lesson?.isFreePreview ?? false}></SwitchOption>
            <SwitchOption label="Required" help="Counts for finishing the course and opens the next lesson." name="isRequired" defaultChecked={lesson?.isRequired ?? true}></SwitchOption>
            <SwitchOption label="Draft" help="Hidden from students until you turn this off." name="isDraft" defaultChecked={lesson?.isDraft ?? false}></SwitchOption>
            <SwitchOption label="Allow download" help="Students get a button to save the video." name="isDownloadable" defaultChecked={lesson?.isDownloadable ?? false}></SwitchOption>
        </Panel>
    )
}
