module.exports = {
    meta: {
        type: 'layout',
        fixable: 'whitespace',
        schema: [],
        messages: {
            unexpected: 'Unexpected blank line between members.',
        },
    },

    create(context) {
        const sourceCode = context.sourceCode;

        function checkMembers(members) {
            for (let i = 1; i < members.length; i++) {
                const previous = members[i - 1];
                const current = members[i];

                if (current.loc.start.line - previous.loc.end.line <= 1) {
                    continue;
                }

                const range = [previous.range[1], current.range[0]];
                const whitespace = sourceCode.text.slice(...range);

                if (!/^[\s,;]+$/.test(whitespace)) {
                    continue;
                }

                context.report({
                    node: current,
                    messageId: 'unexpected',
                    fix: fixer =>
                        fixer.replaceTextRange(
                            range,
                            whitespace.replace(/\r?\n(?:[ \t]*\r?\n)+/g, '\n'),
                        ),
                });
            }
        }

        function checkJSXChildren(children) {
            for (const child of children) {
                if (child.type !== 'JSXText') {
                    continue;
                }

                const whitespace = sourceCode.text.slice(...child.range);

                if (!/^[ \t\r\n]+$/.test(whitespace)) {
                    continue;
                }

                const compact = whitespace.replace(/\r?\n(?:[ \t]*\r?\n)+/g, '\n');

                if (compact === whitespace) {
                    continue;
                }

                context.report({
                    node: child,
                    messageId: 'unexpected',
                    fix: fixer => fixer.replaceTextRange(child.range, compact),
                });
            }
        }

        return {
            TSTypeLiteral(node) {
                checkMembers(node.members);
            },

            TSInterfaceBody(node) {
                checkMembers(node.body);
            },

            ObjectExpression(node) {
                checkMembers(node.properties);
            },

            ObjectPattern(node) {
                checkMembers(node.properties);
            },

            ArrayExpression(node) {
                checkMembers(node.elements.filter(Boolean));
            },

            JSXElement(node) {
                checkJSXChildren(node.children);
            },

            JSXFragment(node) {
                checkJSXChildren(node.children);
            },
        };
    },
};