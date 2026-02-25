import { HttpException, HttpStatus } from "@nestjs/common";
import { CustomUserError } from "./custom.user.enum";
import { I18NEnums } from "./i18n.enum";
import { CustomWorkOrderError } from "./custom.error.enum";


export function workspace_not_found_object(params) {
  return {
    message: 'Node not found',
    code: CustomUserError.WORKSPACE_NOT_FOUND,
    params: params,
  };
}
export function workspace_not_found(name) {
  throw new HttpException({ key: I18NEnums.WORKSPACE_NOT_FOUND ,code:CustomUserError.WORKSPACE_NOT_FOUND,args:{name}}, HttpStatus.NOT_FOUND);
}


export function folder_not_found_object(params) {
  return {
    message: 'Node not found',
    code: CustomUserError.FOLDER_NOT_FOUND,
    params: params,
  };
}
export function folder_not_found(name) {
  throw new HttpException({ key: I18NEnums.FOLDER_NOT_FOUND ,code:CustomUserError.FOLDER_NOT_FOUND,args:{name}}, HttpStatus.NOT_FOUND);
}

export function project_not_found_object(params) {
  return {
    message: 'Node not found',
    code: CustomUserError.PROJECT_NOT_FOUND,
    params: params,
  };
}
export function project_not_found(name) {
  throw new HttpException({ key: I18NEnums.PROJECT_NOT_FOUND ,code:CustomUserError.PROJECT_NOT_FOUND,args:{name}}, HttpStatus.NOT_FOUND);
}


  export function user_already_exists_in_this_workspace(name) {
    throw new HttpException({ key: I18NEnums.USER_ALREADY_EXISTS_IN_WORKSPACE ,code:CustomUserError.USER_ALREADY_EXISTS_IN_WORKSPACE,args:{name}}, HttpStatus.BAD_REQUEST);
  }



  export function user_already_exists_in_this_workspace_object(name) {
    return {
      message: 'error',
      code:CustomUserError.USER_ALREADY_EXISTS_IN_WORKSPACE,
      name
    };
  }




  export function user_already_exists_in_this_workspace_group(name) {
    throw new HttpException({ key: I18NEnums.USER_ALREADY_EXISTS_IN_WORKSPACE_GROUP ,code:CustomUserError.USER_ALREADY_EXISTS_IN_WORKSPACE_GROUP,args:{name}}, HttpStatus.BAD_REQUEST);
  }



  export function user_already_exists_in_this_workspace_group_object(name) {
    return {
      message: 'error',
      code:CustomUserError.USER_ALREADY_EXISTS_IN_WORKSPACE_GROUP,
      name
    };
  }

  export function group_already_exists_in_this_workspace(name) {
    throw new HttpException({ key: I18NEnums.GROUP_ALREADY_EXISTS_IN_WORKSPACE ,code:CustomUserError.GROUP_ALREADY_EXISTS_IN_WORKSPACE,args:{name}}, HttpStatus.BAD_REQUEST);
  }



  export function group_already_exists_in_this_workspace_object(name) {
    return {
      message: 'error',
      code:CustomUserError.GROUP_ALREADY_EXISTS_IN_WORKSPACE,
      name
    };
  }



  export function user_already_exists_in_this_folder(name) {
    throw new HttpException({ key: I18NEnums.USER_ALREADY_EXISTS_IN_FOLDER ,code:CustomUserError.USER_ALREADY_EXISTS_IN_FOLDER,args:{name}}, HttpStatus.BAD_REQUEST);
  }



  export function user_already_exists_in_this_folder_object(name) {
    return {
      message: 'error',
      code:CustomUserError.USER_ALREADY_EXISTS_IN_FOLDER,
      name
    };
  }




  export function user_already_exists_in_this_folder_group(name) {
    throw new HttpException({ key: I18NEnums.USER_ALREADY_EXISTS_IN_FOLDER_GROUP ,code:CustomUserError.USER_ALREADY_EXISTS_IN_FOLDER_GROUP,args:{name}}, HttpStatus.BAD_REQUEST);
  }



  export function user_already_exists_in_this_folder_group_object(name) {
    return {
      message: 'error',
      code:CustomUserError.USER_ALREADY_EXISTS_IN_FOLDER_GROUP,
      name
    };
  }


  export function group_already_exists_in_this_folder(name) {
    throw new HttpException({ key: I18NEnums.GROUP_ALREADY_EXISTS_IN_FOLDER ,code:CustomUserError.GROUP_ALREADY_EXISTS_IN_FOLDER,args:{name}}, HttpStatus.BAD_REQUEST);
  }



  export function group_already_exists_in_this_folder_object(name) {
    return {
      message: 'error',
      code:CustomUserError.GROUP_ALREADY_EXISTS_IN_FOLDER,
      name
    };
  }



  export function user_already_exists_in_this_project(name) {
    throw new HttpException({ key: I18NEnums.USER_ALREADY_EXISTS_IN_PROJECT ,code:CustomUserError.USER_ALREADY_EXISTS_IN_PROJECT,args:{name}}, HttpStatus.BAD_REQUEST);
  }



  export function user_already_exists_in_this_project_object(name) {
    return {
      message: 'error',
      code:CustomUserError.USER_ALREADY_EXISTS_IN_PROJECT,
      name
    };
  }




  export function user_already_exists_in_this_project_group(name) {
    throw new HttpException({ key: I18NEnums.USER_ALREADY_EXISTS_IN_PROJECT_GROUP ,code:CustomUserError.USER_ALREADY_EXISTS_IN_PROJECT_GROUP,args:{name}}, HttpStatus.BAD_REQUEST);
  }



  export function user_already_exists_in_this_project_group_object(name) {
    return {
      message: 'error',
      code:CustomUserError.USER_ALREADY_EXISTS_IN_PROJECT_GROUP,
      name
    };
  }


  export function group_already_exists_in_this_project(name) {
    throw new HttpException({ key: I18NEnums.GROUP_ALREADY_EXISTS_IN_PROJECT ,code:CustomUserError.GROUP_ALREADY_EXISTS_IN_PROJECT,args:{name}}, HttpStatus.BAD_REQUEST);
  }



  export function group_already_exists_in_this_project_object(name) {
    return {
      message: 'error',
      code:CustomUserError.GROUP_ALREADY_EXISTS_IN_FOLDER,
      name
    };
  }

  export function group_not_found() {
    throw new HttpException({ key: I18NEnums.GROUP_NOT_FOUND ,code:CustomUserError.GROUP_NOT_FOUND}, HttpStatus.NOT_FOUND);
  }



  export function group_not_found_object() {
    return {
      message: 'error',
      code:CustomUserError.GROUP_NOT_FOUND
    };
  }

  export function folder_not_found_in_workspace(name) {
    throw new HttpException({ key: I18NEnums.FOLDER_NOT_FOUND_IN_THIS_WORKSPACE ,code:CustomUserError.FOLDER_NOT_FOUND_IN_THIS_WORKSPACE,args:{name}}, HttpStatus.NOT_FOUND);
  }



  export function folder_not_found_in_workspace_object(name) {
    return {
      message: 'error',
      code:CustomUserError.FOLDER_NOT_FOUND_IN_THIS_WORKSPACE,
      name
    };
  }

  export function project_not_found_in_workspace(name) {
    throw new HttpException({ key: I18NEnums.PROJECT_NOT_FOUND_IN_THIS_WORKSPACE ,code:CustomUserError.PROJECT_NOT_FOUND_IN_THIS_WORKSPACE,args:{name}}, HttpStatus.NOT_FOUND);
  }



  export function project_not_found_in_workspace_object(name) {
    return {
      message: 'error',
      code:CustomUserError.PROJECT_NOT_FOUND_IN_THIS_WORKSPACE,
      name
    };
  }


  export function users_not_found_of_user_group(name) {
    throw new HttpException({ key: I18NEnums.USERS_NOT_FOUND_OF_USER_GROUP ,code:CustomUserError.USERS_NOT_FOUND_OF_USER_GROUP,args:{name}}, HttpStatus.NOT_FOUND);
  }



  export function users_not_found_of_user_group_object(name) {
    return {
      message: 'error',
      code:CustomUserError.USERS_NOT_FOUND_OF_USER_GROUP,
      name
    };
  }


  export function user_not_found_in_workspace(name) {
    throw new HttpException({ key: I18NEnums.USER_NOT_FOUND_IN_WORKSPACE ,code:CustomUserError.USER_NOT_FOUND_IN_WORKSPACE,args:{name}}, HttpStatus.NOT_FOUND);
  }



  export function user_not_found_in_workspace_object(name) {
    return {
      message: 'error',
      code:CustomUserError.USER_NOT_FOUND_IN_WORKSPACE,
      name
    };
  }


  export function user_not_found_in_folder(name) {
    throw new HttpException({ key: I18NEnums.USER_NOT_FOUND_IN_FOLDER ,code:CustomUserError.USER_NOT_FOUND_IN_FOLDER,args:{name}}, HttpStatus.NOT_FOUND);
  }



  export function user_not_found_in_folder_object(name) {
    return {
      message: 'error',
      code:CustomUserError.USER_NOT_FOUND_IN_FOLDER,
      name
    };
  }


  export function user_not_found_in_project(name) {
    throw new HttpException({ key: I18NEnums.USER_NOT_FOUND_IN_PROJECT ,code:CustomUserError.USER_NOT_FOUND_IN_PROJECT,args:{name}}, HttpStatus.NOT_FOUND);
  }



  export function user_not_found_in_project_object(name) {
    return {
      message: 'error',
      code:CustomUserError.USER_NOT_FOUND_IN_PROJECT,
      name
    };
  }


  export function startdate_must_be_valid_object() {
    return {
      message: 'error',
      code:CustomWorkOrderError.START_DATE_MUST_BE_VALID
    };
  }

  export function startdate_must_be_valid() {
    throw new HttpException({ key: I18NEnums.START_DATE_MUST_BE_VALID ,code:CustomWorkOrderError.START_DATE_MUST_BE_VALID}, HttpStatus.NOT_FOUND);
  }


  export function user_has_relation_object(params) {
    return {
      message: 'User has relation with group',
      code: CustomUserError.USER_HAS_RELATION,
      params: params,
    };
  }
  export function user_has_relation(name) {
    throw new HttpException({ key: I18NEnums.USER_HAS_RELATION ,code:CustomUserError.USER_HAS_RELATION,args:{name}}, HttpStatus.NOT_FOUND);
  }


  export function user_group_has_relation_object(params) {
    return {
      message: 'User group has relation with sla, state or .etc',
      code: CustomUserError.USER_GROUP_HAS_RELATION,
      params: params,
    };
  }
  export function user_group_has_relation(name) {
    throw new HttpException({ key: I18NEnums.USER_GROUP_HAS_RELATION ,code:CustomUserError.USER_GROUP_HAS_RELATION,args:{name}}, HttpStatus.NOT_FOUND);
  }