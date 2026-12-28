import {blanksFromText , itemsFromText , pairsFromText , settingsToText} from '../../utils/questionText.ts'
import {Input} from '../common/Input.tsx'
import type {LineFieldsProps} from '../../interfaces/types.ts'

// blanks , pairs and items are typed as plain lines
export function LineFields({type , settings , onChange} : LineFieldsProps){
    if(type==='fill_blank'){
        return <Input label="Answers" name="blanks" placeholder={'rises | goes up\nfalls'} help="One blank per line. Split more accepted answers with |" defaultValue={settingsToText(type , settings)} isTextarea={true} isRequired={true} onChange={(value)=>onChange({blanks:blanksFromText(value)})}></Input>
    }
    if(type==='matching'){
        return <Input label="Pairs" name="pairs" placeholder={'Bull = Rising\nBear = Falling'} help="One pair per line, as left = right. Students see the right side mixed." defaultValue={settingsToText(type , settings)} isTextarea={true} isRequired={true} onChange={(value)=>onChange({pairs:pairsFromText(value)})}></Input>
    }
    return <Input label="Items in the right order" name="items" placeholder={'Plan\nBuy\nSell'} help="One item per line. Students see them mixed." defaultValue={settingsToText(type , settings)} isTextarea={true} isRequired={true} onChange={(value)=>onChange({items:itemsFromText(value)})}></Input>
}
