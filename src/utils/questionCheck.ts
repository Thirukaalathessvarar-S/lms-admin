import type {OptionContent , QuestionSettings , QuestionType} from '../interfaces/types.ts'

export function startOptions(type:QuestionType): OptionContent[]{
    if(type==='true_false'){
        return [{body:'True' , isCorrect:true} , {body:'False' , isCorrect:false}];
    }
    return type==='single' || type==='multiple' ? [{body:'' , isCorrect:true} , {body:'' , isCorrect:false}] : [];
}

export function filledOptions(options:OptionContent[]){
    return options.map((option)=>({body:option.body.trim() , isCorrect:option.isCorrect})).filter((option)=>option.body!=='');
}

// what still stops this question from being saved , empty when it is complete
export function questionProblem(type:QuestionType , settings:QuestionSettings , options:OptionContent[]){
    if(type==='single' || type==='multiple'){
        const filled = filledOptions(options);
        const rightCount = filled.filter((option)=>option.isCorrect).length;
        if(filled.length < 2){
            return 'Write at least 2 options';
        }
        if(type==='single' && rightCount!==1){
            return 'Mark one option as right';
        }
        return rightCount===0 ? 'Mark at least one option as right' : '';
    }
    if(type==='fill_blank'){
        const blanks = settings.blanks ?? [];
        return blanks.length===0 || blanks.some((answers)=>answers.length===0) ? 'Write the answers of at least one blank' : '';
    }
    if(type==='matching'){
        const pairs = settings.pairs ?? [];
        return pairs.length < 2 || pairs.some((pair)=>pair.left==='' || pair.right==='') ? 'Write at least 2 pairs, each as left = right' : '';
    }
    if(type==='ordering'){
        return (settings.items ?? []).length < 3 ? 'Write at least 3 items' : '';
    }
    if(type==='hotspot'){
        const values = settings.area ? Object.values(settings.area) : [];
        const isBad = values.length < 4 || values.some((value)=>isNaN(value) || value < 0 || value > 100) || !settings.area?.widthPercent || !settings.area.heightPercent;
        if(!settings.image){
            return 'Choose a picture first';
        }
        return isBad ? 'The right area needs 4 numbers from 0 to 100, with a width and a height' : '';
    }
    if(type==='code' && settings.language==='sql'){
        if(!settings.correctQuery?.trim()){
            return 'Write the correct query';
        }
        return !settings.csvFile && !settings.sampleDatabase ? 'Choose a CSV file first' : '';
    }
    if(type==='code'){
        if(!settings.referenceSolution?.trim()){
            return 'Write your own solution, it proves the tests are fair';
        }
        return (settings.testCases ?? []).length===0 ? 'Add at least one test' : '';
    }
    if(type==='file_upload'){
        const maxMb = (settings.maxFileSizeBytes ?? 0) / 1024 / 1024;
        return !settings.allowedFileTypes?.length || !(maxMb > 0 && maxMb <= 20) ? 'Pick a file type and a size from 1 to 20 MB' : '';
    }
    return '';
}

// a question keeps only the settings of its own type
export function settingsOf(type:QuestionType , settings:QuestionSettings): QuestionSettings{
    const {language = 'python' , starterCode = ''} = settings;
    switch(type){
        case 'fill_blank': return {blanks:settings.blanks};
        case 'matching': return {pairs:settings.pairs};
        case 'ordering': return {items:settings.items};
        case 'hotspot': return {image:settings.image , area:settings.area};
        case 'file_upload': return {allowedFileTypes:settings.allowedFileTypes , maxFileSizeBytes:settings.maxFileSizeBytes};
        case 'code': {
            if(language!=='sql'){
                return {language , starterCode , referenceSolution:settings.referenceSolution , testCases:settings.testCases};
            }
            const table = settings.csvFile ? {csvFile:settings.csvFile} : {sampleDatabase:settings.sampleDatabase};
            return {language , starterCode , correctQuery:settings.correctQuery , expectedRows:settings.expectedRows ?? [] , isOrderImportant:settings.isOrderImportant ?? false , ...table};
        }
        default: return {};
    }
}
