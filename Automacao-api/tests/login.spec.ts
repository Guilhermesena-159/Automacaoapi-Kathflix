import {test, TestInfo, expect} from '@playwright/test';
import { LoginPage } from '../pages/login_page';
import { HomePage } from '../pages/home_page';
import {ADMIN, KathflixApi} from '../api_helper/kathflix_api'

const SENHA_USUARIO_TESTE = 'Senha123'

//Apenas os cenários listados aqui (pelo nome do teste) precisam de um usuário criado pela API
const CENARIOS_COM_USUARIO = ['login com sucesso','Acessar perfil']

let loginPage: LoginPage
let homePage: HomePage
const api = new KathflixApi
let prefixo: string
let creatUser: string

function precisaDeUsuário(testInfo: TestInfo): boolean {
    return CENARIOS_COM_USUARIO.some((nome) => testInfo.title.includes(nome))
}

test.beforeEach(async({page}, testInfo) => {
    loginPage = new LoginPage(page)
    homePage = new HomePage(page)

    if (precisaDeUsuário(testInfo)) {
        prefixo = `autologin-${Date.now()}-${testInfo.workerIndex}-`
        creatUser = await api.criarUsuario(prefixo, SENHA_USUARIO_TESTE)
    }

    await loginPage.acessarSite()
})

test.afterEach(async ({page}, testInfo) => {
    if(precisaDeUsuário(testInfo)) {
        await api.limparPorPrefixo(prefixo)
    }
})

test('login com sucesso', async({page}) => {
    //ACT
    await loginPage.login(creatUser, SENHA_USUARIO_TESTE)
    //ASSERT
    await expect(page).toHaveURL(/home.html/)
    await expect(homePage.username).toHaveText('Usuário Automacao')

})

test('login com senha inválida', async({page}) => {
    await loginPage.login(ADMIN.email, 'Senhaerrada')
    await expect(loginPage.error).toHaveText('E-mail ou senha inválidos')
})

test ('Acessar perfil', async({page}) => {
    await loginPage.login(creatUser, SENHA_USUARIO_TESTE)
    await expect(page).toHaveURL(/home.html/)
    await expect(homePage.profile).toBeVisible
    await homePage.acessarPerfil()
    await expect(page).toHaveURL(/profile.html/);
})