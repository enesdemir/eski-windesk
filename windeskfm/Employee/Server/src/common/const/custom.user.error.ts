import { HttpException, HttpStatus } from "@nestjs/common";
import { CustomUserError } from "./custom.user.enum";
import { I18NEnums } from "./i18n.enum";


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

  export function CHECK_ACCESS_TOKEN_ERROR(){
    throw new HttpException({ key: I18NEnums.CHECK_ACCESS_TOKEN_ERROR ,code:CustomUserError.CHECK_ACCESS_TOKEN_ERROR}, HttpStatus.BAD_REQUEST);
  }

  export function LOGOUT_ERROR(){
    throw new HttpException({ key: I18NEnums.LOGOUT_ERROR ,code:CustomUserError.LOGOUT_ERROR}, HttpStatus.BAD_REQUEST);
  }

  export function REFRESH_TOKEN_CANNOT_BE_CREATED(){
    throw new HttpException({ key: I18NEnums.REFRESH_TOKEN_CANNOT_BE_CREATED ,code:CustomUserError.CHECK_ACCESS_TOKEN_ERROR}, HttpStatus.BAD_REQUEST);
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


  export function user_node_not_found(name) {
    throw new HttpException({ key: I18NEnums.USER_NODE_NOT_FOUND ,code:CustomUserError.USER_NODE_NOT_FOUND,args:{name}}, HttpStatus.NOT_FOUND);
  }



  export function user_node_not_found_object(name) {
    return {
      message: 'error',
      code:CustomUserError.USER_NODE_NOT_FOUND,
      name
    };
  }


  export function main_node_not_found(name) {
    throw new HttpException({ key: I18NEnums.MAIN_NODE_NOT_FOUND ,code:CustomUserError.MAIN_NODE_NOT_FOUND,args:{name}}, HttpStatus.NOT_FOUND);
  }


  export function ALREADY_EXIST(name) {
    throw new HttpException({ key: I18NEnums.TYPE_ALREADY_EXISTS ,code:CustomUserError.USER_ALREADY_EXISTS_IN_FOLDER,args:{name}}, HttpStatus.BAD_REQUEST);
  }



  export function main_node_not_found_object(name) {
    return {
      message: 'error',
      code:CustomUserError.MAIN_NODE_NOT_FOUND,
      name
    };
  }

  export function role_not_found(name) {
    throw new HttpException({ key: I18NEnums.ROLE_NOT_FOUND ,code:CustomUserError.ROLE_NOT_FOUND,args:{name}}, HttpStatus.NOT_FOUND);
  }



  export function role_not_found_object(name) {
    return {
      message: 'error',
      code:CustomUserError.ROLE_NOT_FOUND,
      name
    };
  }


  export function user_has_picture() {
    throw new HttpException({ key: I18NEnums.USER_HAS_IMAGE ,code:CustomUserError.USER_HAS_IMAGE}, HttpStatus.NOT_FOUND);
  }



  export function user_has_picture_object() {
    return {
      message: 'error',
      code:CustomUserError.USER_HAS_IMAGE,
  
    };
  }


  export function passwords_not_matched() {
    throw new HttpException({ key: I18NEnums.PASSWORDS_NOT_MATCH ,code:CustomUserError.PASSWORDS_NOT_MATCH}, HttpStatus.NOT_FOUND);
  }



  export function passwords_not_matched_object() {
    return {
      message: 'error',
      code:CustomUserError.PASSWORDS_NOT_MATCH
    };
  }

  export function NODE_NOT_FOUND_IN_REALM(name) {
    throw new HttpException(
      {
    
        key: I18NEnums.NODE_NOT_FOUND_IN_REALM,
        args: {name:name},
        code: CustomUserError.NODE_NOT_FOUND_IN_REALM,
      },
      HttpStatus.NOT_FOUND,
    );
    }

    export function USER_HAS_ALREADY_THIS_ROLE(name) {
      throw new HttpException(
        {
      
          key: I18NEnums.USER_HAS_ALREADY_THIS_ROLE,
          args: {name:name},
          code: CustomUserError.USER_HAS_ALREADY_THIS_ROLE,
        },
        HttpStatus.BAD_REQUEST,
      );
      }   

      export function USER_HAS_NO_THIS_ROLE(name) {
        throw new HttpException(
          {
        
            key: I18NEnums.USER_HAS_NO_THIS_ROLE,
            args: {name:name},
            code: CustomUserError.USER_HAS_NO_THIS_ROLE,
          },
          HttpStatus.NOT_FOUND,
        );
        } 
        export function GROUP_ALREADY_EXISTS_IN_CONTAINER(name){
          throw new HttpException(
            {
          
              key: I18NEnums.GROUP_ALREADY_EXISTS_IN_CONTAINER,
              args: {name:name},
              code: CustomUserError.GROUP_ALREADY_EXISTS_IN_PROJECT,
            },
            HttpStatus.NOT_FOUND,
          );
          } 
        