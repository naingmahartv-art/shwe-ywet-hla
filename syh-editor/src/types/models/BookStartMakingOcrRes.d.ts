export interface BookStartMakingOcrRes {
  message: string
  operation_name: string
  polling_endpoint: string
  status: string
}


export interface BookMakingOcrResult {
  done: boolean
  message: string
  result_files?: ResultFile[]
  status: string
}

export interface ResultFile {
  name: string
  uri: string
}
