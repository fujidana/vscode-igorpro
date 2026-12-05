import * as vscode from 'vscode';
import { DictionaryController } from './dictionaryController';
import { FileController } from './fileController';

export const languageConfiguration: vscode.LanguageConfiguration = {
	indentationRules: {
		increaseIndentPattern: /^\s*(?:(?:threadsafe\s+)?(?:(?:static|override)\s+)?(?:if|else(?:if)?|do|for|switch|strswitch|try|catch|macro|menu|function|submenu|structure|Proc|Picture|Window)\b|(?:case\b[^:]*|default\s*):)/i,
		decreaseIndentPattern: /^\s*(?:else(?:if)?|while|catch|end(?:if|for|switch|structure|try|macro)?)\b/i,
	}
};

export function activate(context: vscode.ExtensionContext) {
	// For case-insensitive match, the following settings are defined here
	// using regular expression literals, instead of string literals in
	// a JSON file (`language-configuration.json`).
	context.subscriptions.push(
		vscode.languages.setLanguageConfiguration('igorpro', languageConfiguration)
	);

	const dictionaryController = new DictionaryController(context);
	const fileController = new FileController(context, dictionaryController.externalOperationMap);

	dictionaryController.fileController = fileController;
}

export function deactivate() { }
