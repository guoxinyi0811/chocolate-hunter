export type Award = {competition:string;year:number;medal:'gold'|'silver'|'bronze';source:string};
export type Product = {id:string;name:string;awards:Award[]};
export type Brand = {id:string;name:string;region:string;type:string;intro:string;products:Product[];website?:string;image?:string;imageSource?:string;imageBackground?:string};
export type RecordData = {version:1;tried:string[];custom:Record<string,Product[]>};
