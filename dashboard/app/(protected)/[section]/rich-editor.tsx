'use client';
import {CKEditor} from '@ckeditor/ckeditor5-react';
import {
 ClassicEditor,Essentials,Paragraph,Heading,Bold,Italic,Strikethrough,Code,Link,AutoLink,List,BlockQuote,HorizontalLine,
 Image,ImageBlock,ImageInsertViaUrl,ImageToolbar,ImageTextAlternative,Table,TableToolbar,Autoformat,PasteFromOffice,Markdown,
 type EditorConfig
} from 'ckeditor5';
import 'ckeditor5/ckeditor5.css';

/**
 * CKEditor 5 for blog articles. The Markdown plugin makes the editor read and write Markdown,
 * so posts stay as .md files and the website renders them exactly like the auto-written ones.
 * Only formats the website renderer supports are on the toolbar.
 */
const config:EditorConfig={
 licenseKey:'GPL',
 plugins:[Essentials,Paragraph,Heading,Bold,Italic,Strikethrough,Code,Link,AutoLink,List,BlockQuote,HorizontalLine,
  Image,ImageBlock,ImageInsertViaUrl,ImageToolbar,ImageTextAlternative,Table,TableToolbar,Autoformat,PasteFromOffice,Markdown],
 toolbar:{items:['undo','redo','|','heading','|','bold','italic','strikethrough','code','|','link','bulletedList','numberedList','|','blockQuote','insertTable','insertImageViaUrl','horizontalLine'],shouldNotGroupWhenFull:false},
 heading:{options:[
  {model:'paragraph',title:'Paragraph',class:'ck-heading_paragraph'},
  {model:'heading2',view:'h2',title:'Heading',class:'ck-heading_heading2'},
  {model:'heading3',view:'h3',title:'Sub heading',class:'ck-heading_heading3'},
 ]},
 image:{toolbar:['imageTextAlternative']},
 table:{contentToolbar:['tableColumn','tableRow']},
 link:{defaultProtocol:'https://'},
 placeholder:'Write the article…',
};

export default function RichEditor({value,onChange}:{value:string;onChange:(v:string)=>void}){
 return <div className="rich-editor">
  <CKEditor editor={ClassicEditor} config={{...config,initialData:value}} onChange={(_,editor)=>onChange(editor.getData())}/>
 </div>;
}
