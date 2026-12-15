# Flows

Paths through several skills that the user chose to keep. The ask-skills skill reads this
first when asked how skills fit together, and adds a flow here only when the user agrees.

Format of each flow:

```
## <name>: <when to use it, in one line>

1. /<skill>: <what it does in this flow>. Move on when <…>.
2. /<skill>: <…>
```

For the mattpocock skills, their own router `ask-matt` holds the map; it is not copied here.
